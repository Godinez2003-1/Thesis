using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;

namespace src.Repositories.Interfaces
{
    public interface IScheduleRepository
    {
        Task<IEnumerable<ScheduleResponseDto>> GetSchedulesAsync();
        Task<IEnumerable<ScheduleResponseDto>> GetSchedulesByDateAsync(DateTime date);
        Task AutoAssignedSchedulesAsync();
        Task EditScheduleByIdAsync(Guid id, EditScheduleDto dto);
        Task<bool> ExistsAsync(Guid id);

        Task<IEnumerable<ScheduleResponseDto>> GetSchedulesByStationAsync(Guid staffId, DateTime date);
    }
}