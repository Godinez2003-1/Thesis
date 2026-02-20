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
                .Where(s => s.Role == Role.Staff && s.Assigned == false)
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

            // Dynamic start date - example: start tomorrow
            var startDate = today.AddDays(1);

            // If start date is Sunday, return (or you could start Monday)
            if (startDate.DayOfWeek == DayOfWeek.Sunday) return;

            // Calculate days until Sunday (inclusive)
            int daysUntilSunday = ((int)DayOfWeek.Sunday - (int)startDate.DayOfWeek + 7) % 7;
            int daysToSchedule = daysUntilSunday + 1; // +1 to include Sunday

            var staffs = await _context.Staffs
                .Where(s => s.Assigned == false && s.Role == Role.Staff)
                .OrderBy(s => s.StaffId)
                .ToListAsync();

            var shifts = await _context.Shifts
                .OrderBy(s => s.ShiftId)
                .ToListAsync();

            // Load staff stations with their stations and assignments
            var staffStations = await _context.StaffStations
                .Include(ss => ss.Station)
                    .ThenInclude(st => st.Assignments.OrderBy(a => a.Position))
                .OrderBy(ss => ss.StaffStationId)
                .ToListAsync();

            if (!staffs.Any() || !shifts.Any() || !staffStations.Any())
                return;

            // ROTATION TRACKERS
            Dictionary<Guid, int> staffStationRotation = new();

            // Dynamic schedule (startDate to Sunday)
            for (int day = 0; day < daysToSchedule; day++)  // CHANGED: from 7 to daysToSchedule
            {
                var scheduleDate = startDate.AddDays(day);

                // Check if schedule already exists for this date
                var schedule = await _context.Schedules
                    .Where(s => s.Date.Date == scheduleDate.Date)
                    .FirstOrDefaultAsync();

                if (schedule == null)
                {
                    schedule = new Schedule
                    {
                        Date = scheduleDate
                    };
                    await _context.Schedules.AddAsync(schedule);
                    await _context.SaveChangesAsync();
                }

                // Track assignment usage counts per station for today
                Dictionary<Guid, Dictionary<Guid, int>> stationAssignmentUsage = new();

                // Track station usage for balancing
                Dictionary<Guid, int> stationUsageCount = new();

                // Shuffle staff order each day for more variation
                var shuffledStaffs = staffs.OrderBy(s => Guid.NewGuid()).ToList();

                for (int staffIndex = 0; staffIndex < shuffledStaffs.Count; staffIndex++)
                {
                    var staff = shuffledStaffs[staffIndex];

                    // Skip if staff is on rest day
                    var isRestDay = await _context.RestDays.AnyAsync(rd => rd.StaffId == staff.StaffId && rd.RestDayDate.Date == scheduleDate.Date);
                    if (isRestDay) continue;


                    // Get all stations this staff can work at
                    var availableStaffStations = staffStations
                        .Where(ss => ss.StaffId == staff.StaffId)
                        .OrderBy(ss => ss.StaffStationId)
                        .ToList();

                    if (!availableStaffStations.Any())
                        continue;

                    // Initialize station rotation for this staff if needed
                    if (!staffStationRotation.ContainsKey(staff.StaffId))
                        staffStationRotation[staff.StaffId] = staffIndex;

                    // Get candidate stations ordered by least usage
                    var candidateStations = availableStaffStations
                        .Select(ss => new
                        {
                            StaffStation = ss,
                            Station = ss.Station,
                            UsageCount = stationUsageCount.ContainsKey(ss.Station.StationId)
                                ? stationUsageCount[ss.Station.StationId]
                                : 0
                        })
                        .OrderBy(x => x.UsageCount) // Least used stations first
                        .ThenBy(x => x.StaffStation.StaffStationId)
                        .ToList();

                    var selectedCandidate = candidateStations.FirstOrDefault();
                    if (selectedCandidate == null)
                        continue;

                    var staffStation = selectedCandidate.StaffStation;
                    var station = selectedCandidate.Station;

                    // Update station usage count
                    if (!stationUsageCount.ContainsKey(station.StationId))
                        stationUsageCount[station.StationId] = 0;
                    stationUsageCount[station.StationId]++;

                    if (station?.Assignments == null || !station.Assignments.Any())
                        continue;

                    var assignments = station.Assignments.OrderBy(a => a.Position).ToList();

                    // Initialize assignment usage tracking for this station if needed
                    if (!stationAssignmentUsage.ContainsKey(station.StationId))
                    {
                        stationAssignmentUsage[station.StationId] = new Dictionary<Guid, int>();
                        foreach (var ass in assignments)
                        {
                            stationAssignmentUsage[station.StationId][ass.AssignmentId] = 0;
                        }
                    }

                    // Find the least used assignment at this station
                    var assignmentUsageDict = stationAssignmentUsage[station.StationId];
                    var leastUsedAssignment = assignments
                        .OrderBy(a => assignmentUsageDict.ContainsKey(a.AssignmentId) ? assignmentUsageDict[a.AssignmentId] : 0)
                        .ThenBy(a => Guid.NewGuid()) // Random tiebreaker
                        .FirstOrDefault();

                    if (leastUsedAssignment == null)
                        continue;

                    var assignment = leastUsedAssignment;

                    // Update assignment usage count
                    if (!assignmentUsageDict.ContainsKey(assignment.AssignmentId))
                        assignmentUsageDict[assignment.AssignmentId] = 0;
                    assignmentUsageDict[assignment.AssignmentId]++;

                    // Get shift - adjusted for dynamic start
                    int shiftIndex = (day + staffIndex) % shifts.Count;
                    var shift = shifts[shiftIndex];

                    // Create schedule detail
                    await _context.ScheduleDetails.AddAsync(new ScheduleDetail
                    {
                        ScheduleId = schedule!.ScheduleId,
                        StaffId = staff.StaffId,
                        FullName = staff.FirstName + " " + staff.MiddleName + " " + staff.LastName,
                        ShiftName = shift.ShiftName,
                        TimeIn = shift.TimeIn,
                        TimeOut = shift.TimeOut,
                        BreakStart = shift.BreakStart,
                        BreakEnd = shift.BreakEnd,
                        StationName = station.StationName,
                        Position = assignment.Position,
                        SideDuty = assignment.SideDuty,
                    });
                    staff.Assigned = true;

                }

                await _context.SaveChangesAsync();
            }
        }

        public async Task EditScheduleByIdAsync(Guid id, EditScheduleDto dto)
        {
            var schedule = await _context.ScheduleDetails.FindAsync(id) ?? throw new KeyNotFoundException($"Schedule detail with ID {id} not found.");

            var shift = await _context.Shifts.FindAsync(dto.ShiftId)
                ?? throw new KeyNotFoundException($"Shift with ID {dto.ShiftId} not found.");

            var assignment = await _context.Assignments.FindAsync(dto.AssignmentId)
                ?? throw new KeyNotFoundException($"Assignment with ID {dto.AssignmentId} not found.");

            // Include Station explicitly
            var staffStation = await _context.StaffStations
                .Include(ss => ss.Station)
                .FirstOrDefaultAsync(ss => ss.StaffStationId == dto.StaffStationId)
                ?? throw new KeyNotFoundException($"StaffStation with ID {dto.StaffStationId} not found.");

            // Update schedule
            schedule.ShiftName = shift.ShiftName;
            schedule.TimeIn = shift.TimeIn;
            schedule.TimeOut = shift.TimeOut;
            schedule.BreakStart = shift.BreakStart;
            schedule.BreakEnd = shift.BreakEnd;
            schedule.StationName = staffStation.Station.StationName;
            schedule.Position = assignment.Position;
            schedule.SideDuty = assignment.SideDuty;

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
                StaffId = detail.StaffId,
                FullName = detail.FullName,
                ShiftName = detail.ShiftName,
                TimeIn = detail.TimeIn,
                TimeOut = detail.TimeOut,
                BreakStart = detail.BreakStart,
                BreakEnd = detail.BreakEnd,
                StationName = detail.StationName,
                Position = detail.Position,
                SideDuty = detail.SideDuty,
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
                StaffId = detail.StaffId,
                FullName = detail.FullName,
                ShiftName = detail.ShiftName,
                TimeIn = detail.TimeIn,
                TimeOut = detail.TimeOut,
                BreakStart = detail.BreakStart,
                BreakEnd = detail.BreakEnd,
                StationName = detail.StationName,
                Position = detail.Position,
                SideDuty = detail.SideDuty,
                Date = s.Date
            }))
            .ToListAsync();
        }

        public async Task<IEnumerable<ScheduleResponseDto>> GetSchedulesByStationAsync(Guid staffId, DateTime date)
        {
            var station = await _context.Schedules
                .Where(s => s.Date.Date == date.Date)
                .SelectMany(s => s.ScheduleDetails)
                .Where(sd => sd.StaffId == staffId)
                .Select(sd => sd.StationName) // or sd.Station.Name
                .FirstOrDefaultAsync();

            return await _context.Schedules
           .Where(s => s.Date.Date == date.Date)
           .SelectMany(s => s.ScheduleDetails.Where(s => s.StationName == station).Select(detail => new ScheduleResponseDto
           {
               ScheduleId = detail.ScheduleDetailId,
               StaffId = detail.StaffId,
               FullName = detail.FullName,
               ShiftName = detail.ShiftName,
               TimeIn = detail.TimeIn,
               TimeOut = detail.TimeOut,
               BreakStart = detail.BreakStart,
               BreakEnd = detail.BreakEnd,
               StationName = detail.StationName,
               Position = detail.Position,
               SideDuty = detail.SideDuty,
               Date = s.Date
           }))
           .ToListAsync();
        }
    }
}