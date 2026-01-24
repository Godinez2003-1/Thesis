using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos
{
    public class EditShiftDto
    {
        public string ShiftName { get; set; } = string.Empty;
        public TimeOnly TimeIn { get; set; }
        public TimeOnly TimeOut { get; set; }
        public TimeOnly BreakStart { get; set; }
        public TimeOnly BreakEnd { get; set; }
    }
}