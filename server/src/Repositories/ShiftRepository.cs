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
            var query = _context.Shifts.AsQueryable();
            var count = _context.Shifts.Count();

            var shifts = await query.OrderByDescending(s => s.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return (shifts, count);
        }

        public async Task<Shift> GetByIdAsync(Guid id) => await _context.Shifts.FindAsync(id) ?? throw new KeyNotFoundException("Shift not found");

        public async Task AddAsync(Shift entity)
        {
            await _context.Shifts.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Guid id, EditShiftDto dto)
        {
            var shift = await GetByIdAsync(id);

            _context.Entry(shift).CurrentValues.SetValues(dto);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var shift = await GetByIdAsync(id);

            _context.Shifts.Remove(shift);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Shift>> GetShiftsAsync()
        {
            return await _context.Shifts.ToListAsync();
        }
    }
}