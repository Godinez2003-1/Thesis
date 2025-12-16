using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Data;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Repositories.Interfaces;

namespace src.Repositories
{
    public class StaffRepository : BaseRepository<Staff>, IStaffRepository
    {
        public StaffRepository(OptiSchedDbContext context, ILogger<StaffRepository> logger) : base(context, logger)
        {

        }
        public async Task AddAsync(Staff entity)
        {
            await _context.Staffs.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Guid id, EditStaffDto dto)
        {
            var trackedEntity = await GetByIdAsync(id);
            _context.Entry(trackedEntity).CurrentValues.SetValues(dto);
            await _context.SaveChangesAsync();
        }

    }
}