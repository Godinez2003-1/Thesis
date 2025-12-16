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
    public class StaffController : BaseController<Staff, StaffResponseDto>
    {
        readonly IStaffHelper _helper;
        public StaffController(IStaffHelper helper) : base(helper)
        {
            _helper = helper;
        }

        [HttpPost]
        public async Task<IActionResult> AddAsync(CreateStaffDto dto)
        {
            await _helper.AddAsync(dto);
            return StatusCode(201, ApiResponseDto.Success("Added successfuly"));
        }

        [HttpPut]
        public async Task<IActionResult> UpdateAsync(Guid id, EditStaffDto dto)
        {
            await _helper.UpdateAsync(id, dto);
            return StatusCode(200, ApiResponseDto.Success("Updated successfuly"));
        }
    }
}