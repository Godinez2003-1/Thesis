using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;
using src.Entities;

namespace src.Helpers.Interfaces
{
    public interface IStaffHelper : IBaseHelper<Staff, StaffResponseDto>
    {
        Task AddAsync(CreateStaffDto dto);
        Task UpdateAsync(Guid id, EditStaffDto dto);
    }
}