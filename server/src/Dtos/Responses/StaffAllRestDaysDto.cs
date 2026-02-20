using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos.Responses
{
    public class StaffAllRestDaysDto
    {
        public Guid Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public List<DateTime> RestDays { get; set; } = new List<DateTime>();
    }
}