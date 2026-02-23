using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Entities;
using src.Enums;

namespace src.HangfireJobs
{
    public class ScheduleJob
    {
        readonly OptiSchedDbContext _context;
        readonly ILogger<ScheduleJob> _logger;
        public ScheduleJob(OptiSchedDbContext context, ILogger<ScheduleJob> logger)
        {
            _context = context;
            _logger = logger;
        }

        public void Execute()
        {
            var today = new DateTime(2026, 2, 16);

            int daysSinceMonday = ((int)today.DayOfWeek - (int)DayOfWeek.Monday + 7) % 7;
            var startDate = today.AddDays(-daysSinceMonday); 

            var staffs = _context.Staffs
                .Where(s => s.Role == Role.Staff && s.DeletedAt == null)
                .OrderBy(s => s.StaffId)
                .ToList();

            var shifts = _context.Shifts
                .Where(s => s.DeletedAt == null)
                .OrderBy(s => s.ShiftId)
                .ToList();

            var staffStations = _context.StaffStations
                .Include(ss => ss.Station)
                    .ThenInclude(st => st.Assignments.Where(a => a.DeletedAt == null).OrderBy(a => a.Position))
                .Where(ss => ss.Status == true)
                .OrderBy(ss => ss.StaffStationId)
                .ToList();

            if (!staffs.Any() || !shifts.Any() || !staffStations.Any())
                return;

            Dictionary<Guid, int> staffStationRotation = new();

            for (int day = 0; day < 7; day++)
            {
                var scheduleDate = startDate.AddDays(day);
                _logger.LogInformation(scheduleDate.ToString());
                
                var schedule = new Schedule
                {
                    Date = scheduleDate
                };

                _context.Schedules.Add(schedule);
                _context.SaveChanges();

                Dictionary<Guid, Dictionary<Guid, int>> stationAssignmentUsage = new();
                Dictionary<Guid, int> stationUsageCount = new();

                var shuffledStaffs = staffs.OrderBy(s => Guid.NewGuid()).ToList();

                for (int staffIndex = 0; staffIndex < shuffledStaffs.Count; staffIndex++)
                {
                    var staff = shuffledStaffs[staffIndex];

                    bool isRestDay = _context.RestDays.Any(r => r.StaffId == staff.StaffId && r.RestDayDate.Date == scheduleDate.Date);

                    if (isRestDay) continue;

                    var availableStaffStations = staffStations
                        .Where(ss => ss.StaffId == staff.StaffId)
                        .OrderBy(ss => ss.StaffStationId)
                        .ToList();

                    if (!availableStaffStations.Any())
                        continue;

                    if (!staffStationRotation.ContainsKey(staff.StaffId))
                        staffStationRotation[staff.StaffId] = staffIndex;

                    var candidateStations = availableStaffStations
                        .Select(ss => new
                        {
                            StaffStation = ss,
                            Station = ss.Station,
                            UsageCount = stationUsageCount.ContainsKey(ss.Station.StationId)
                                ? stationUsageCount[ss.Station.StationId]
                                : 0
                        })
                        .OrderBy(x => x.UsageCount) 
                        .ThenBy(x => x.StaffStation.StaffStationId)
                        .ToList();

                    var selectedCandidate = candidateStations.FirstOrDefault();
                    if (selectedCandidate == null)
                        continue;

                    var staffStation = selectedCandidate.StaffStation;
                    var station = selectedCandidate.Station;

                    if (!stationUsageCount.ContainsKey(station.StationId))
                        stationUsageCount[station.StationId] = 0;
                    stationUsageCount[station.StationId]++;

                    if (station?.Assignments == null || !station.Assignments.Any())
                        continue;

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

                    if (leastUsedAssignment == null)
                        continue;

                    var assignment = leastUsedAssignment;

                    if (!assignmentUsageDict.ContainsKey(assignment.AssignmentId))
                        assignmentUsageDict[assignment.AssignmentId] = 0;
                    assignmentUsageDict[assignment.AssignmentId]++;

                    int shiftIndex = (day + staffIndex) % shifts.Count;
                    var shift = shifts[shiftIndex];

                    _context.ScheduleDetails.Add(new ScheduleDetail
                    {
                        ScheduleId = schedule.ScheduleId,
                        StaffId = staff.StaffId,
                        ShiftId = shift.ShiftId,
                        StationId = station.StationId,
                        TaskId = assignment.AssignmentId 
                    });
                    
                    staff.Assigned = true;
                }

                _context.SaveChanges();
            }
        }
    }
}