using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using src.Dtos;
using src.Dtos.Responses;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public class ScheduleHelper : BaseHelper, IScheduleHelper
    {
        readonly IScheduleRepository _repository;

        public ScheduleHelper(IMapper mapper, IScheduleRepository repository) : base(mapper)
        {
            _repository = repository;
        }

        public async Task AutoAssignedSchedulesAsync()
        {
            await _repository.AutoAssignedSchedulesAsync();
        }

        public async Task EditScheduleByIdAsync(Guid id, EditScheduleDto dto)
        {
            if (!await _repository.ExistsAsync(id)) throw new KeyNotFoundException("Schedule not found");
            await _repository.EditScheduleByIdAsync(id, dto);
        }

        public Task<IEnumerable<ScheduleResponseDto>> GetSchedulesAsync()
        {
            return _repository.GetSchedulesAsync();
        }

        public Task<IEnumerable<ScheduleResponseDto>> GetschedulesByDateAsync(DateTime date)
        {
            return _repository.GetSchedulesByDateAsync(date);
        }

        public Task<IEnumerable<ScheduleResponseDto>> GetSchedulesByStationAsync(Guid staffId, DateTime date)
        {
            return _repository.GetSchedulesByStationAsync(staffId, date);
        }
    }
}