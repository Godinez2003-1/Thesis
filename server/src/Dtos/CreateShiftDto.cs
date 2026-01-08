using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos
{
    public class CreateShiftDto
    {
        public string ShiftName { get; set; } = string.Empty;
        public TimeOnly TimeIn { get; set; }
        public TimeOnly TimeOut { get; set; }
    }
}