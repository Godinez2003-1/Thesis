using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Enums;
using src.Repositories.Interfaces;

namespace src.Repositories
{
    public class ScheduleRepository : BaseRepository, IScheduleRepository
    {
        public ScheduleRepository(OptiSchedDbContext context) : base(context)
        {

        }

        public async Task AutoAssignedSchedulesAsync()
        {
            var today = DateTime.Today;
            int month = today.Month;
            int year = today.Year;

            var staffsRestDays = _context.Staffs
                .Where(s => s.Role == Role.Staff && s.Assigned == false && s.DeletedAt == null)
                .ToList();

            var random = new Random();

            foreach (var staff in staffsRestDays)
            {
                int daysInMonth = DateTime.DaysInMonth(year, month);
                int startDay = today.Day;
                int firstDay = random.Next(startDay + 1, daysInMonth + 1);

                int secondDay;
                do
                {
                    secondDay = random.Next(startDay + 1, daysInMonth + 1);
                } while (secondDay == firstDay);

                var restDays = new RestDay[]
                {
                    new()
                    {
                        RestDayId = Guid.NewGuid(),
                        StaffId = staff.StaffId,
                        RestDayDate = new DateTime(year, month, firstDay)
                    },
                    new()
                    {
                        RestDayId = Guid.NewGuid(),
                        StaffId = staff.StaffId,
                        RestDayDate = new DateTime(year, month, secondDay)
                    }
                };
                await _context.RestDays.AddRangeAsync(restDays);
            }

            await _context.SaveChangesAsync();

            var startDate = today.AddDays(1);
            if (startDate.DayOfWeek == DayOfWeek.Sunday) return;

            int daysUntilSunday = ((int)DayOfWeek.Sunday - (int)startDate.DayOfWeek + 7) % 7;
            int daysToSchedule = daysUntilSunday + 1;

            var staffs = await _context.Staffs
                .Where(s => s.Assigned == false && s.Role == Role.Staff && s.DeletedAt == null)
                .OrderBy(s => s.StaffId)
                .ToListAsync();

            var shifts = await _context.Shifts
                .Where(s => s.DeletedAt == null)
                .OrderBy(s => s.ShiftId)
                .ToListAsync();

            var staffStations = await _context.StaffStations
                .Include(ss => ss.Station)
                    .ThenInclude(st => st.Assignments.Where(a => a.DeletedAt == null).OrderBy(a => a.Position))
                .Where(ss => ss.Status == true)
                .OrderBy(ss => ss.StaffStationId)
                .ToListAsync();

            if (!staffs.Any() || !shifts.Any() || !staffStations.Any())
                return;

            Dictionary<Guid, int> staffStationRotation = new();

            for (int day = 0; day < daysToSchedule; day++) 
            {
                var scheduleDate = startDate.AddDays(day);

                var schedule = await _context.Schedules
                    .Where(s => s.Date.Date == scheduleDate.Date)
                    .FirstOrDefaultAsync();

                if (schedule == null)
                {
                    schedule = new Schedule { Date = scheduleDate };
                    await _context.Schedules.AddAsync(schedule);
                    await _context.SaveChangesAsync();
                }

                Dictionary<Guid, Dictionary<Guid, int>> stationAssignmentUsage = new();
                Dictionary<Guid, int> stationUsageCount = new();

                var shuffledStaffs = staffs.OrderBy(s => Guid.NewGuid()).ToList();

                for (int staffIndex = 0; staffIndex < shuffledStaffs.Count; staffIndex++)
                {
                    var staff = shuffledStaffs[staffIndex];

                    var isRestDay = await _context.RestDays.AnyAsync(rd => rd.StaffId == staff.StaffId && rd.RestDayDate.Date == scheduleDate.Date);
                    if (isRestDay) continue;

                    var availableStaffStations = staffStations
                        .Where(ss => ss.StaffId == staff.StaffId)
                        .OrderBy(ss => ss.StaffStationId)
                        .ToList();

                    if (!availableStaffStations.Any()) continue;

                    if (!staffStationRotation.ContainsKey(staff.StaffId))
                        staffStationRotation[staff.StaffId] = staffIndex;

                    var candidateStations = availableStaffStations
                        .Select(ss => new
                        {
                            StaffStation = ss,
                            Station = ss.Station,
                            UsageCount = stationUsageCount.ContainsKey(ss.Station.StationId) ? stationUsageCount[ss.Station.StationId] : 0
                        })
                        .OrderBy(x => x.UsageCount)
                        .ThenBy(x => x.StaffStation.StaffStationId)
                        .ToList();

                    var selectedCandidate = candidateStations.FirstOrDefault();
                    if (selectedCandidate == null) continue;

                    var staffStation = selectedCandidate.StaffStation;
                    var station = selectedCandidate.Station;

                    if (!stationUsageCount.ContainsKey(station.StationId))
                        stationUsageCount[station.StationId] = 0;
                    stationUsageCount[station.StationId]++;

                    if (station?.Assignments == null || !station.Assignments.Any()) continue;

                    var assignments = station.Assignments.OrderBy(a => a.Position).ToList();

                    if (!stationAssignmentUsage.ContainsKey(station.StationId))
                    {
                        stationAssignmentUsage[station.StationId] = new Dictionary<Guid, int>();
                        foreach (var ass in assignments)
                        {
                            stationAssignmentUsage[station.StationId][ass.AssignmentId] = 0;
                        }
                    }

                    var assignmentUsageDict = stationAssignmentUsage[station.StationId];
                    var leastUsedAssignment = assignments
                        .OrderBy(a => assignmentUsageDict.ContainsKey(a.AssignmentId) ? assignmentUsageDict[a.AssignmentId] : 0)
                        .ThenBy(a => Guid.NewGuid())
                        .FirstOrDefault();

                    if (leastUsedAssignment == null) continue;

                    var assignment = leastUsedAssignment;

                    if (!assignmentUsageDict.ContainsKey(assignment.AssignmentId))
                        assignmentUsageDict[assignment.AssignmentId] = 0;
                    assignmentUsageDict[assignment.AssignmentId]++;

                    int shiftIndex = (day + staffIndex) % shifts.Count;
                    var shift = shifts[shiftIndex];

                    await _context.ScheduleDetails.AddAsync(new ScheduleDetail
                    {
                        ScheduleId = schedule!.ScheduleId,
                        StaffId = staff.StaffId,
                        ShiftId = shift.ShiftId,
                        StationId = station.StationId,
                        TaskId = assignment.AssignmentId 
                    });
                    
                    staff.Assigned = true;
                }

                await _context.SaveChangesAsync();
            }
        }

        public async Task EditScheduleByIdAsync(Guid id, EditScheduleDto dto)
        {
            var schedule = await _context.ScheduleDetails.FindAsync(id) 
                ?? throw new KeyNotFoundException($"Schedule detail with ID {id} not found.");

            if (!await _context.Shifts.AnyAsync(s => s.ShiftId == dto.ShiftId && s.DeletedAt == null))
                throw new KeyNotFoundException($"Shift with ID {dto.ShiftId} not found.");

            if (!await _context.Assignments.AnyAsync(a => a.AssignmentId == dto.AssignmentId && a.DeletedAt == null))
                throw new KeyNotFoundException($"Assignment with ID {dto.AssignmentId} not found.");

            var staffStation = await _context.StaffStations
                .FirstOrDefaultAsync(ss => ss.StaffStationId == dto.StaffStationId && ss.Status == true)
                ?? throw new KeyNotFoundException($"StaffStation with ID {dto.StaffStationId} not found.");

            var schedules = await _context.Schedules.Where(s => s.ScheduleId == schedule.ScheduleId).ToListAsync();

            foreach (var sch in schedules)
            {
               if(sch.Date.Date < DateTime.Today)
                   throw new InvalidOperationException("Cannot edit schedule details for past schedules.");
            }

            schedule.ShiftId = dto.ShiftId;
            schedule.TaskId = dto.AssignmentId;
            schedule.StationId = staffStation.StationId;

            await _context.SaveChangesAsync();
        }

        public Task<bool> ExistsAsync(Guid id)
        {
            return _context.ScheduleDetails.AnyAsync(s => s.ScheduleDetailId == id);
        }

        public async Task<IEnumerable<ScheduleResponseDto>> GetSchedulesAsync()
        {
            return await _context.Schedules.SelectMany(s => s.ScheduleDetails.Select(detail => new ScheduleResponseDto
            {
                ScheduleId = detail.ScheduleDetailId,
                StaffId = detail.StaffId ?? Guid.Empty,
                FullName = detail.Staff != null? detail.Staff.FirstName + " " + detail.Staff.MiddleName + " " + detail.Staff.LastName : "Unassigned Staff",
                ShiftName = detail.Shift != null ? detail.Shift.ShiftName : "Unassigned Shift", 
                TimeIn = detail.Shift != null ? detail.Shift.TimeIn : new TimeOnly(0,0,0),
                TimeOut = detail.Shift != null ? detail.Shift.TimeOut : new TimeOnly(0,0,0),
                BreakStart = detail.Shift != null ? detail.Shift.BreakStart : new TimeOnly(0,0,0),
                BreakEnd = detail.Shift != null ? detail.Shift.BreakEnd : new TimeOnly(0,0,0),
                StationName = detail.Station != null ? detail.Station.StationName : "Unassigned Station",
                Position = detail.Task != null ? detail.Task.Position : "Unassigned Position",
                SideDuty = detail.Task != null ? detail.Task.SideDuty : "Unassigned Side Duty",
                Date = s.Date
            }))
            .ToListAsync();
        }

        public async Task<IEnumerable<ScheduleResponseDto>> GetSchedulesByDateAsync(DateTime date)
        {
            return await _context.Schedules
                .Where(s => s.Date.Date == date.Date)
                .SelectMany(s => s.ScheduleDetails.Select(detail => new ScheduleResponseDto
                {
                    ScheduleId = detail.ScheduleDetailId,
                    StaffId = detail.StaffId ?? Guid.Empty,
                    FullName = detail.Staff != null ? detail.Staff.FirstName + " " + detail.Staff.MiddleName + " " + detail.Staff.LastName : "Unassigned Staff",
                    ShiftName = detail.Shift != null ? detail.Shift.ShiftName : "Unassigned Shift",
                    TimeIn = detail.Shift != null ? detail.Shift.TimeIn : new TimeOnly(0,0,0),
                    TimeOut = detail.Shift != null ? detail.Shift.TimeOut : new TimeOnly(0,0,0),
                    BreakStart = detail.Shift != null ? detail.Shift.BreakStart : new TimeOnly(0,0,0),
                    BreakEnd = detail.Shift != null ? detail.Shift.BreakEnd : new TimeOnly(0,0,0),
                    StationName = detail.Station != null ? detail.Station.StationName : "Unassigned Station",
                    Position = detail.Task != null ? detail.Task.Position : "Unassigned Position",
                    SideDuty = detail.Task != null ? detail.Task.SideDuty : "Unassigned Side Duty",
                    Date = s.Date
                }))
                .ToListAsync();
        }

        public async Task<IEnumerable<ScheduleResponseDto>> GetSchedulesByStationAsync(Guid staffId, DateTime date)
        {
            var stationId = await _context.Schedules
                .Where(s => s.Date.Date == date.Date)
                .SelectMany(s => s.ScheduleDetails)
                .Where(sd => sd.StaffId == staffId)
                .Select(sd => sd.StationId) 
                .FirstOrDefaultAsync();

            return await _context.Schedules
                .Where(s => s.Date.Date == date.Date)
                .SelectMany(s => s.ScheduleDetails
                    .Where(sd => sd.StationId == stationId) 
                    .Select(detail => new ScheduleResponseDto
                    {
                        ScheduleId = detail.ScheduleDetailId,
                        StaffId = detail.StaffId ?? Guid.Empty,
                        FullName = detail.Staff != null ? detail.Staff.FirstName + " " + detail.Staff.MiddleName + " " + detail.Staff.LastName : "Unassigned Staff",
                        ShiftName = detail.Shift != null ? detail.Shift.ShiftName : "Unassigned Shift",
                        TimeIn = detail.Shift != null ? detail.Shift.TimeIn : new TimeOnly(0,0,0),
                        TimeOut = detail.Shift != null ? detail.Shift.TimeOut : new TimeOnly(0,0,0),
                        BreakStart = detail.Shift != null ? detail.Shift.BreakStart : new TimeOnly(0,0,0),
                        BreakEnd = detail.Shift != null ? detail.Shift.BreakEnd : new TimeOnly(0,0,0),
                        StationName = detail.Station != null ? detail.Station.StationName : "Unassigned Station",
                        Position = detail.Task != null ? detail.Task.Position : "Unassigned Position",
                        SideDuty = detail.Task != null ? detail.Task.SideDuty : "Unassigned Side Duty",
                        Date = s.Date
                    }))
                .ToListAsync();
        }
    }
}