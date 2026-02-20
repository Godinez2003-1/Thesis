using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos.Responses
{
    public class StaffRestDayDto
    {
        public Guid Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public DateTime? FirstRestDay { get; set; }
        public DateTime? SecondRestDay { get; set; }
    }
}