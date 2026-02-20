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
            // Start of week (Monday)
            var today = DateTime.Today;
            //var today = new DateTime(2026, 2, 9);


            // Calculate days since Monday (0 = Monday, 1 = Tuesday, etc.)
            int daysSinceMonday = ((int)today.DayOfWeek - (int)DayOfWeek.Monday + 7) % 7;
            var startDate = today.AddDays(-daysSinceMonday); // This gives us the Monday

            var staffs = _context.Staffs
                .Where(s => s.Role == Role.Staff)
                .OrderBy(s => s.StaffId)
                .ToList();

            var shifts = _context.Shifts
                .OrderBy(s => s.ShiftId)
                .ToList();

            // Load staff stations with their stations and assignments
            var staffStations = _context.StaffStations
                .Include(ss => ss.Station)
                    .ThenInclude(st => st.Assignments.OrderBy(a => a.Position))
                .OrderBy(ss => ss.StaffStationId)
                .ToList();

            if (!staffs.Any() || !shifts.Any() || !staffStations.Any())
                return;


            // ROTATION TRACKERS
            Dictionary<Guid, int> staffStationRotation = new();

            // 7-day schedule (Monday to Sunday)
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


                // Track assignment usage counts per station for today
                Dictionary<Guid, Dictionary<Guid, int>> stationAssignmentUsage = new();

                // Track station usage for balancing
                Dictionary<Guid, int> stationUsageCount = new();

                // Shuffle staff order each day for more variation
                var shuffledStaffs = staffs.OrderBy(s => Guid.NewGuid()).ToList();

                for (int staffIndex = 0; staffIndex < shuffledStaffs.Count; staffIndex++)
                {
                    var staff = shuffledStaffs[staffIndex];

                    // SKIP IF STAFF IS ON REST DAY
                    bool isRestDay = _context.RestDays.Any(r => r.StaffId == staff.StaffId && r.RestDayDate.Date == scheduleDate.Date);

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

                    // Get shift
                    int shiftIndex = (day + staffIndex) % shifts.Count;
                    var shift = shifts[shiftIndex];

                    // Create schedule detail
                    _context.ScheduleDetails.Add(new ScheduleDetail
                    {
                        ScheduleId = schedule.ScheduleId,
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

                _context.SaveChanges();

            }

        }




    }
}