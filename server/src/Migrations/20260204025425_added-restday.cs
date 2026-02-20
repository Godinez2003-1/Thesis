using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace src.Migrations
{
    /// <inheritdoc />
    public partial class addedrestday : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "FirstRestDay",
                table: "Staffs");

            migrationBuilder.DropColumn(
                name: "SecondRestDay",
                table: "Staffs");

            migrationBuilder.CreateTable(
                name: "RestDay",
                columns: table => new
                {
                    RestDayId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RestDayDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    StaffId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RestDay", x => x.RestDayId);
                    table.ForeignKey(
                        name: "FK_RestDay_Staffs_StaffId",
                        column: x => x.StaffId,
                        principalTable: "Staffs",
                        principalColumn: "StaffId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_RestDay_StaffId",
                table: "RestDay",
                column: "StaffId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RestDay");

            migrationBuilder.AddColumn<DateTime>(
                name: "FirstRestDay",
                table: "Staffs",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "SecondRestDay",
                table: "Staffs",
                type: "datetime2",
                nullable: true);
        }
    }
}
