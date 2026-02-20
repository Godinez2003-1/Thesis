using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Enums;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public class StaffHelper : BaseHelper, IStaffHelper
    {
        readonly IStaffRepository _staffRepository;
        public StaffHelper(IMapper mapper, IStaffRepository staffRepository) : base(mapper)
        {
            _staffRepository = staffRepository;
        }

        public async Task<PagedResultDto<StaffResponseDto>> GetAllAsync(string? email, int page, int pageSize)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 10) pageSize = 10;

            var (staffs, count) = await _staffRepository.GetPaginatedStaffsAsync(email, page, pageSize);
            var items = _mapper.Map<IEnumerable<StaffResponseDto>>(staffs);

            return new PagedResultDto<StaffResponseDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = count
            };
        }

        public async Task<StaffResponseDto> GetByIdAsync(Guid id)
        {
            if (!await _staffRepository.ExistsAsync(id)) throw new KeyNotFoundException("Staff not found");

            var staff = await _staffRepository.GetByIdAsync(id);
            return _mapper.Map<StaffResponseDto>(staff);
        }

        public async Task AddAsync(CreateStaffWithStationDto dto)
        {
            var staffDto = new CreateStaffDto()
            {
                FirstName = dto.FirstName,
                MiddleName = dto.MiddleName,
                LastName = dto.LastName,
                Email = dto.Email,
                Role = dto.Role
            };

            var stationsId = dto.StationIds;
            var mapped = _mapper.Map<Staff>(staffDto);
            await _staffRepository.AddAsync(mapped, stationsId);
        }

        public async Task UpdateAsync(Guid id, EditStaffWithStationDto dto)
        {
            if (!await _staffRepository.ExistsAsync(id)) throw new KeyNotFoundException("Staff not found");
            var staff = new EditStaffDto()
            {
                FirstName = dto.FirstName,
                MiddleName = dto.MiddleName,
                LastName = dto.LastName,
                Email = dto.Email,
                Role = dto.Role
            };

            await _staffRepository.UpdateAsync(id, staff, dto.StationIds);
        }
        public async Task DeleteAsync(Guid id)
        {
            if (!await _staffRepository.ExistsAsync(id)) throw new KeyNotFoundException("Staff not found");
            await _staffRepository.DeleteAsync(id);
        }

        public async Task AddStaffToStationAsync(Guid staffId, List<Guid> stationIds)
        {
            if (!await _staffRepository.ExistsAsync(staffId)) throw new KeyNotFoundException("Staff not found");
            await _staffRepository.AddStaffToStationAsync(staffId, stationIds);
        }

        public async Task<IEnumerable<StationResponseDto>> GetStaffAssignedStationAsync(Guid staffId)
        {
            if (!await _staffRepository.ExistsAsync(staffId)) throw new KeyNotFoundException("Staff not found");
            return await _staffRepository.GetStaffAssignedStationAsync(staffId);
        }

        public async Task<int> GetUnAssignedCountAsync()
        {
            return await _staffRepository.GetUnAssignedCountAsync();
        }

        public Task<Guid> GetStaffStationIdAsync(Guid staffId, Guid stationId)
        {
            return _staffRepository.GetStaffStationIdAsync(staffId, stationId);
        }

        public async Task<IEnumerable<StaffAllRestDaysDto>> GetStaffsRestDaysAsync()
        {
            return await _staffRepository.GetStaffsRestDaysAsync();
        }

        public async Task<StaffAllRestDaysDto?> GetStaffRestDaysAsync(Guid staffId)
        {
            return await _staffRepository.GetStaffRestDaysAsync(staffId);
        }

        public Task EditEmailByIdAsync(Guid id, EditEmailDto email)
        {
            if (!_staffRepository.ExistsAsync(id).Result) throw new KeyNotFoundException("Staff not found");
            return _staffRepository.EditEmailByIdAsync(id, email);
        }
    }
}