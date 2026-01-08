using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos.Responses
{
    public class StaffNameDto
    {
        public Guid StaffId { get; set; }
        public string FullName { get; set; } = string.Empty;
    }
}