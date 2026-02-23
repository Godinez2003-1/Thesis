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
            
            var nextMonth = today.AddMonths(1);

            var checkDate = today.AddDays(1);
            bool nextWeekContainsNextMonth = Enumerable.Range(1, 7) 
                .Select(offset => today.AddDays(offset))
                .Any(d => d.Month != nextMonth.Month);

            if (!nextWeekContainsNextMonth) return;

            int month = nextMonth.Month;
            int year = nextMonth.Year;

            bool alreadyGenerated = await _context.RestDays
                .AnyAsync(r => r.RestDayDate.Month == month && r.RestDayDate.Year == year);

            if (alreadyGenerated)
            {
                return; 
            }

            var staffs = _context.Staffs
                .Where(s => s.Role == Role.Staff && s.DeletedAt == null) 
                .OrderBy(s => Guid.NewGuid()) 
                .ToList();

            if (!staffs.Any()) return; 

            int daysInMonth = DateTime.DaysInMonth(year, month);

            var dayCounts = new Dictionary<int, int>();
            for (int d = 1; d <= daysInMonth; d++)
                dayCounts[d] = 0;

            var restDaysList = new List<RestDay>();

            foreach (var staff in staffs)
            {
                int firstDay = dayCounts
                    .OrderBy(kv => kv.Value) 
                    .ThenBy(kv => kv.Key)    
                    .First().Key;
                dayCounts[firstDay]++;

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