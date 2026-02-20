using System;
using System.Linq;
using src.Data;
using src.Entities;
using src.Enums;

namespace src.HangfireJobs
{
    public class RestDayJob
    {
        private readonly OptiSchedDbContext _context;

        public RestDayJob(OptiSchedDbContext context)
        {
            _context = context;
        }

        public async Task Execute()
        {
            //var today = DateTime.Today;

            var today = new DateTime(2026, 1, 24);
            var nextMonth = today.AddMonths(1);

            // Guard: check if any day in the next 7 days is in the next month
            today = today.AddDays(1);
            bool nextWeekContainsNextMonth = Enumerable.Range(1, 7) // 1 to 7 days ahead
                .Select(offset => today.AddDays(offset))
                .Any(d => d.Month != nextMonth.Month);

            if (!nextWeekContainsNextMonth) return;

            int month = nextMonth.Month;
            int year = nextMonth.Year;

            var staffs = _context.Staffs
                .Where(s => s.Role == Role.Staff)
                .OrderBy(s => Guid.NewGuid()) // shuffle
                .ToList();


            int daysInMonth = DateTime.DaysInMonth(year, month);

            // Dictionary to track how many staff have each day as rest
            var dayCounts = new Dictionary<int, int>();
            for (int d = 1; d <= daysInMonth; d++)
                dayCounts[d] = 0;

            var restDaysList = new List<RestDay>();

            foreach (var staff in staffs)
            {
                // Pick first rest day: day with fewest staff, break ties by smallest day
                int firstDay = dayCounts
                    .OrderBy(kv => kv.Value) // fewest assigned
                    .ThenBy(kv => kv.Key)    // break ties: smallest day first
                    .First().Key;
                dayCounts[firstDay]++;

                // Pick second rest day: fewest staff, not same as first, break ties by smallest day
                int secondDay = dayCounts
                    .Where(kv => kv.Key != firstDay)
                    .OrderBy(kv => kv.Value)
                    .ThenBy(kv => kv.Key)
                    .First().Key;
                dayCounts[secondDay]++;


                restDaysList.AddRange(new[]
                {
                new RestDay
                {
                    RestDayId = Guid.NewGuid(),
                    StaffId = staff.StaffId,
                    RestDayDate = new DateTime(year, month, firstDay)
                },
                new RestDay
                {
                    RestDayId = Guid.NewGuid(),
                    StaffId = staff.StaffId,
                    RestDayDate = new DateTime(year, month, secondDay)
                }
            });
            }

            await _context.RestDays.AddRangeAsync(restDaysList);
            await _context.SaveChangesAsync();
        }



    }
}
