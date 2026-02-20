using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;
using src.Helpers.Interfaces;

namespace src.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StaffController : ControllerBase
    {
        readonly IStaffHelper _helper;
        public StaffController(IStaffHelper helper)
        {
            _helper = helper;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAsync(string? email, int page = 1, int pageSize = 10)
        {
            var results = await _helper.GetAllAsync(email, page, pageSize);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdAsync(Guid id)
        {
            var result = await _helper.GetByIdAsync(id);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", result));
        }

        [HttpPost]
        public async Task<IActionResult> AddAsync(CreateStaffWithStationDto dto)
        {
            await _helper.AddAsync(dto);
            return StatusCode(201, ApiResponseDto.Success("Added successfuly"));
        }

        [HttpPut]
        public async Task<IActionResult> UpdateAsync(Guid id, EditStaffWithStationDto dto)
        {
            await _helper.UpdateAsync(id, dto);
            return StatusCode(200, ApiResponseDto.Success("Updated successfuly"));
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAsync(Guid id)
        {
            await _helper.DeleteAsync(id);
            return StatusCode(204, ApiResponseDto.Success("Deleted successfuly"));
        }

        [HttpPost("assign")]
        public async Task<IActionResult> AssignAsync([FromQuery] Guid staffId, [FromBody] List<Guid> stationIds)
        {
            await _helper.AddStaffToStationAsync(staffId, stationIds);
            return StatusCode(201, ApiResponseDto.Success("Assigned successfuly"));
        }

        [HttpGet("assign/station")]
        public async Task<IActionResult> GetStaffAssignedToStationAsync([FromQuery] Guid staffId)
        {
            var results = await _helper.GetStaffAssignedStationAsync(staffId);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("unassign")]
        public async Task<IActionResult> GetUnAssignCountASync()
        {
            var results = await _helper.GetUnAssignedCountAsync();
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("staffstationId")]
        public async Task<IActionResult> GetStaffByStationIdAsync([FromQuery] Guid stationId, [FromQuery] Guid staffId)
        {
            var results = await _helper.GetStaffStationIdAsync(staffId, stationId);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("restdays")]
        public async Task<IActionResult> GetStaffsRestDaysAsync()
        {
            var results = await _helper.GetStaffsRestDaysAsync();
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("restdays/{staffId}")]
        public async Task<IActionResult> GetStaffRestDaysAsync(Guid staffId)
        {
            var results = await _helper.GetStaffRestDaysAsync(staffId);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpPut("{id}/email")]
        public async Task<IActionResult> EditEmailByIdAsync(Guid id, [FromBody] EditEmailDto email)
        {
            await _helper.EditEmailByIdAsync(id, email);
            return StatusCode(200, ApiResponseDto.Success("Updated successfuly"));
        }
    }
}