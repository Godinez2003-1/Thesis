using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Entities;

namespace src.Repositories.Interfaces
{
    public interface IShiftRepository
    {
        Task<(IEnumerable<Shift> shifts, int count)> GetPaginatedShiftsAsync(int page, int pageSize);
        Task<IEnumerable<Shift>> GetShiftsAsync();
        Task<Shift> GetByIdAsync(Guid id);
        Task AddAsync(Shift entity);
        Task UpdateAsync(Guid id, EditShiftDto dto);
        Task DeleteAsync(Guid id);
    }
}