using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace src.Migrations
{
    /// <inheritdoc />
    public partial class revisestaff : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Staffs_Stations_StationId",
                table: "Staffs");

            migrationBuilder.DropIndex(
                name: "IX_Staffs_StationId",
                table: "Staffs");

            migrationBuilder.DropColumn(
                name: "StationId",
                table: "Staffs");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "StationId",
                table: "Staffs",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Staffs_StationId",
                table: "Staffs",
                column: "StationId");

            migrationBuilder.AddForeignKey(
                name: "FK_Staffs_Stations_StationId",
                table: "Staffs",
                column: "StationId",
                principalTable: "Stations",
                principalColumn: "StationId");
        }
    }
}
