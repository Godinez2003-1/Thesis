using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public class ShiftHelper : BaseHelper, IShiftHelper
    {
        readonly IShiftRepository _repository;
        public ShiftHelper(IMapper mapper, IShiftRepository repository) : base(mapper)
        {
            _repository = repository;
        }

        public async Task<PagedResultDto<ShiftResponseDto>> GetAllAsync(int page, int pageSize)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 10) pageSize = 10;

            var (shifts, count) = await _repository.GetPaginatedShiftsAsync(page, pageSize);
            var items = _mapper.Map<IEnumerable<ShiftResponseDto>>(shifts);

            return new PagedResultDto<ShiftResponseDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = count
            };
        }

        public async Task<ShiftResponseDto> GetByIdAsync(Guid id)
        {
            var entity = await _repository.GetByIdAsync(id);
            return _mapper.Map<ShiftResponseDto>(entity);
        }

        public async Task AddAsync(CreateShiftDto createShiftDto)
        {
            var shiftEntity = _mapper.Map<Shift>(createShiftDto);
            await _repository.AddAsync(shiftEntity);
        }

        public async Task UpdateAsync(Guid id, EditShiftDto dto) => await _repository.UpdateAsync(id, dto);
        public async Task DeleteAsync(Guid id) => await _repository.DeleteAsync(id);

        public async Task<IEnumerable<ShiftResponseDto>> GetAllAsync()
        {
            var shifts = await _repository.GetShiftsAsync();
            return _mapper.Map<IEnumerable<ShiftResponseDto>>(shifts);
        }
    }
}