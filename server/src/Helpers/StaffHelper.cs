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
        readonly IStationRepository _stationRepository;
        readonly IAssignmentRepository _assignmentRepository;
        public StaffHelper(IMapper mapper, IStaffRepository staffRepository, IStationRepository stationRepository, IAssignmentRepository assignmentRepository) : base(mapper)
        {
            _staffRepository = staffRepository;
            _stationRepository = stationRepository;
            _assignmentRepository = assignmentRepository;
        }

        public async Task<PagedResultDto<StaffResponseDto>> GetAllAsync(int page, int pageSize)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 10) pageSize = 10;

            var (staffs, count) = await _staffRepository.GetPaginatedStaffsAsync(page, pageSize);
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
                Status = dto.Status,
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
                Status = dto.Status,
                Role = dto.Role
            };

            await _staffRepository.UpdateAsync(id, staff, dto.StationIds);
        }
        public async Task DeleteAsync(Guid id)
        {
            if (!await _staffRepository.ExistsAsync(id)) throw new KeyNotFoundException("Staff not found");
            await _staffRepository.DeleteAsync(id);
        }

        // public async Task<IEnumerable<StaffNameDto>> GetAllUnassignedStaffAsync()
        // {
        //     var staffs = await _staffRepository.GetAllUnassignedStaffAsync();
        //     return _mapper.Map<IEnumerable<StaffNameDto>>(staffs);
        // }

        // public async Task AssignStaffToStationAsync(Guid staffId, Guid stationId)
        // {
        //     if (!await _staffRepository.ExistsAsync(staffId)) throw new KeyNotFoundException("Staff not found");
        //     if (!await _stationRepository.ExistsAsync(stationId)) throw new KeyNotFoundException("Station not found");

        //     await _staffRepository.AssignStaffToStationAsync(staffId, stationId);
        // }

        // public async Task<IEnumerable<StaffNameDto>> GetAllByStationIdAsync(Guid stationId)
        // {
        //     if (!await _stationRepository.ExistsAsync(stationId)) throw new KeyNotFoundException("Station not found");

        //     var stafffs = await _staffRepository.GetAllByStationIdAsync(stationId);
        //     return _mapper.Map<IEnumerable<StaffNameDto>>(stafffs);
        // }

        public async Task AssignStaffToAssignmentAsync(Guid staffId, Guid assignmentId)
        {
            if (!await _staffRepository.ExistsAsync(staffId)) throw new KeyNotFoundException("Staff not found");
            if (!await _assignmentRepository.ExistsAsync(assignmentId)) throw new KeyNotFoundException("Assignment not found");

            await _staffRepository.AssignStaffToAssignmentAsync(staffId, assignmentId);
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
    }
}