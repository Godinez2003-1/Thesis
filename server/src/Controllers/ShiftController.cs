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
    public class ShiftController : ControllerBase
    {
        readonly IShiftHelper _helper;
        public ShiftController(IShiftHelper shiftHelper)
        {
            _helper = shiftHelper;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAsync(int page = 1, int pageSize = 10)
        {
            var results = await _helper.GetAllAsync(page, pageSize);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllAsync()
        {
            var results = await _helper.GetAllAsync();
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", results));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdAsync(Guid id)
        {
            var result = await _helper.GetByIdAsync(id);
            return StatusCode(200, ApiResponseDto.Success("Fetch successfuly", result));
        }

        [HttpPost]
        public async Task<IActionResult> AddShiftAsync([FromBody] CreateShiftDto createShiftDto)
        {

            await _helper.AddAsync(createShiftDto);
            return StatusCode(201, ApiResponseDto.Success("Added successfuly"));
        }

        [HttpPut]
        public async Task<IActionResult> EditShiftAsync([FromQuery] Guid id, [FromBody] EditShiftDto dto)
        {
            await _helper.UpdateAsync(id, dto);
            return Ok(ApiResponseDto.Success("Updated successfuly"));
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAsync(Guid id)
        {
            await _helper.DeleteAsync(id);
            return StatusCode(204, ApiResponseDto.Success("Deleted successfuly"));
        }
    }
}