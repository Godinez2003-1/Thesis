using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace src.Migrations
{
    /// <inheritdoc />
    public partial class reviseshift : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "BreakOut",
                table: "Shifts",
                newName: "BreakStart");

            migrationBuilder.RenameColumn(
                name: "BreakIn",
                table: "Shifts",
                newName: "BreakEnd");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "BreakStart",
                table: "Shifts",
                newName: "BreakOut");

            migrationBuilder.RenameColumn(
                name: "BreakEnd",
                table: "Shifts",
                newName: "BreakIn");
        }
    }
}
