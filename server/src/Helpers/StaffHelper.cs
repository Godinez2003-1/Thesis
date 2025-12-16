using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Enums;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public class StaffHelper : BaseHelper<Staff, StaffResponseDto>, IStaffHelper
    {
        readonly IStaffRepository _repository;
        public StaffHelper(IMapper mapper, IStaffRepository repository) : base(mapper, repository)
        {
            _repository = repository;
        }

        public async Task AddAsync(CreateStaffDto dto)
        {
            var mapped = _mapper.Map<Staff>(dto);
            await _repository.AddAsync(mapped);
        }

        public async Task UpdateAsync(Guid id, EditStaffDto dto)
        {
            await _repository.UpdateAsync(id, dto);
        }
    }
}