using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;

namespace src.Helpers.Interfaces
{
    public interface IShiftHelper
    {
        Task<PagedResultDto<ShiftResponseDto>> GetAllAsync(int page, int pageSize);
        Task<IEnumerable<ShiftResponseDto>> GetAllAsync();
        Task<ShiftResponseDto> GetByIdAsync(Guid id);
        Task AddAsync(CreateShiftDto createShiftDto);
        Task UpdateAsync(Guid id, EditShiftDto dto);
        Task DeleteAsync(Guid id);
    }
}