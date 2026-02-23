using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Dtos;
using src.Entities;
using src.Repositories.Interfaces;

namespace src.Repositories
{
    public class ShiftRepository : BaseRepository, IShiftRepository
    {
        public ShiftRepository(OptiSchedDbContext context) : base(context)
        {
        }

        public async Task<(IEnumerable<Shift> shifts, int count)> GetPaginatedShiftsAsync(int page, int pageSize)
        {
            var query = _context.Shifts.Where(s => s.DeletedAt == null).AsQueryable();
            var count = await query.CountAsync();

            var shifts = await query.OrderByDescending(s => s.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return (shifts, count);
        }

        public async Task<Shift> GetByIdAsync(Guid id) 
        {
            var shift = await _context.Shifts.FirstOrDefaultAsync(s => s.ShiftId == id && s.DeletedAt == null);
            return shift ?? throw new KeyNotFoundException("Shift not found");
        }

        public async Task AddAsync(Shift entity)
        {
            await _context.Shifts.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Guid id, EditShiftDto dto)
        {
            var oldShift = await GetByIdAsync(id);
            var today = DateTime.Today;
           
            bool hasPastSchedules = await _context.ScheduleDetails
                .AnyAsync(sd => sd.ShiftId == id && sd.Schedule.Date < today);

            if (!hasPastSchedules)
            {
                oldShift.ShiftName = dto.ShiftName;
                oldShift.TimeIn = dto.TimeIn;
                oldShift.TimeOut = dto.TimeOut;
                oldShift.BreakStart = dto.BreakStart;
                oldShift.BreakEnd = dto.BreakEnd;
                
                await _context.SaveChangesAsync();
                return; 
            }

            oldShift.DeletedAt = DateTime.Now;

            var newShiftId = Guid.NewGuid();
            var newShift = new Shift
            {
                ShiftId = newShiftId, 
                ShiftName = dto.ShiftName,
                TimeIn = dto.TimeIn,
                TimeOut = dto.TimeOut,
                BreakStart = dto.BreakStart,
                BreakEnd = dto.BreakEnd,
                CreatedAt = DateTime.Now 
            };

            await _context.Shifts.AddAsync(newShift);

            var futureScheduleDetails = await _context.ScheduleDetails
                .Where(sd => sd.ShiftId == id && sd.Schedule.Date >= today)
                .ToListAsync();

            foreach (var detail in futureScheduleDetails)
            {
                detail.ShiftId = newShiftId;
            }

            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var shift = await GetByIdAsync(id);
            var today = DateTime.Today;

            bool hasPastSchedules = await _context.ScheduleDetails.AnyAsync(sd => sd.ShiftId == id && sd.Schedule.Date < today);

            if (!hasPastSchedules)
            {
                _context.Shifts.Remove(shift); 
            }
            else
            {
                shift.DeletedAt = DateTime.Now;
            }

            var futureSchedules = await _context.ScheduleDetails
                .Where(sd => sd.ShiftId == id && sd.Schedule.Date >= today)
                .ToListAsync();

            foreach (var detail in futureSchedules)
            {
                detail.ShiftId = null;
            }

            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Shift>> GetShiftsAsync()
        {
            return await _context.Shifts.Where(s => s.DeletedAt == null).ToListAsync();
        }
    }
}