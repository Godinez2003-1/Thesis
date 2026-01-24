using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;

namespace src.Repositories.Interfaces
{
    public interface IScheduleHelper
    {
        Task<IEnumerable<ScheduleResponseDto>> GetschedulesByDateAsync(DateTime date);
        Task<IEnumerable<ScheduleResponseDto>> GetSchedulesAsync();
        Task AutoAssignedSchedulesAsync();
        Task EditScheduleByIdAsync(Guid id, EditScheduleDto dto);
    }
}