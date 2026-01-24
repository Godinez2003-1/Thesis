using System;
using System.Linq;
using src.Data;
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
            var today = DateTime.Today;
            int month = today.Month;
            int year = today.Year;

            var staffsRestDays = _context.Staffs
                .Where(s => s.Status == Status.Available && s.Role == Role.Staff)
                .ToList();

            var random = new Random();

            foreach (var staff in staffsRestDays)
            {
                int daysInMonth = DateTime.DaysInMonth(year, month);

                int startDay = 1; // You can change to today.Day if you want only future days

                // Generate first rest day
                int firstDay = random.Next(startDay, daysInMonth + 1);

                // Generate second rest day (ensure it's not the same as first)
                int secondDay;
                do
                {
                    secondDay = random.Next(startDay, daysInMonth + 1);
                } while (secondDay == firstDay);

                // Assign rest days to staff
                staff.FirstRestDay = new DateTime(year, month, firstDay);
                staff.SecondRestDay = new DateTime(year, month, secondDay);
            }

            await _context.SaveChangesAsync();

        }

    }
}
