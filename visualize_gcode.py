import turtle
import math
import re
import sys
from pathlib import Path

class GCodeVisualizer:
    def __init__(self, filename):
        self.filename = filename
        self.canvas = turtle.Screen()
        self.canvas.setup(width=1000, height=800)
        self.canvas.bgcolor("white")
        
        self.pen = turtle.Turtle()
        self.pen.speed(0)
        self.pen.pensize(2)
        self.pen.hideturtle()
        
        # Draw grid
        self.draw_grid()
        
        # Parse and draw
        self.current_pos = [0, 0, 5]  # x, y, z (z=5 is safe height)
        self.start_pos = None
        self.parse_and_draw(filename)
        
        # Add title
        title = turtle.Turtle()
        title.hideturtle()
        title.penup()
        title.goto(0, 380)
        title.write(f"G-Code: {Path(filename).name}", align="center", font=("Arial", 16, "bold"))
        
        self.canvas.mainloop()
    
    def draw_grid(self):
        """Draw reference grid"""
        grid_pen = turtle.Turtle()
        grid_pen.speed(0)
        grid_pen.pencolor("lightgray")
        grid_pen.pensize(1)
        grid_pen.hideturtle()
        
        # Draw grid lines every 10 units
        for i in range(-50, 100, 10):
            grid_pen.penup()
            grid_pen.goto(i, -50)
            grid_pen.pendown()
            grid_pen.goto(i, 100)
            
            grid_pen.penup()
            grid_pen.goto(-50, i)
            grid_pen.pendown()
            grid_pen.goto(100, i)
        
        # Draw origin
        grid_pen.pencolor("red")
        grid_pen.pensize(2)
        grid_pen.penup()
        grid_pen.goto(-2, 0)
        grid_pen.pendown()
        grid_pen.goto(2, 0)
        grid_pen.penup()
        grid_pen.goto(0, -2)
        grid_pen.pendown()
        grid_pen.goto(0, 2)
    
    def parse_and_draw(self, filename):
        """Parse G-code and draw"""
        try:
            with open(filename, 'r') as f:
                lines = f.readlines()
        except FileNotFoundError:
            print(f"File not found: {filename}")
            return
        
        for line in lines:
            line = line.strip()
            if not line or line.startswith(';'):
                continue
            
            # Parse G-code
            self.process_gcode_line(line)
    
    def process_gcode_line(self, line):
        """Process a single G-code line"""
        # Extract G command
        g_match = re.search(r'G(\d+)', line)
        if not g_match:
            return
        
        g_code = g_match.group(1)
        
        # Extract coordinates
        x = self.extract_value(line, 'X', self.current_pos[0])
        y = self.extract_value(line, 'Y', self.current_pos[1])
        z = self.extract_value(line, 'Z', self.current_pos[2])
        
        # Extract arc center for G02/G03
        i = self.extract_value(line, 'I', 0)
        j = self.extract_value(line, 'J', 0)
        
        if g_code == '0':  # G00 - Rapid (never draw)
            self.rapid_move(x, y, z)
        elif g_code == '1':  # G01 - Linear (draw if Z < 0)
            self.linear_move(x, y, z)
        elif g_code == '2':  # G02 - Arc CW (draw if Z < 0)
            self.arc_move(x, y, z, i, j, clockwise=True)
        elif g_code == '3':  # G03 - Arc CCW (draw if Z < 0)
            self.arc_move(x, y, z, i, j, clockwise=False)
    
    def extract_value(self, line, param, default):
        """Extract parameter value from line"""
        match = re.search(rf'{param}([-+]?\d+\.?\d*)', line)
        return float(match.group(1)) if match else default
    
    def rapid_move(self, x, y, z):
        """G00 - Rapid move (never draws)"""
        self.pen.penup()
        self.pen.goto(x, y)
        self.current_pos = [x, y, z]
    
    def linear_move(self, x, y, z):
        """G01 - Linear interpolation (draw if Z < 0)"""
        is_cutting = z < 0
        
        if is_cutting:
            self.pen.pendown()
            self.pen.pencolor("black")
        else:
            self.pen.penup()
        
        self.pen.goto(x, y)
        self.current_pos = [x, y, z]
    
    def arc_move(self, x, y, z, i, j, clockwise=True):
        """G02/G03 - Arc movement (draw if Z < 0)"""
        is_cutting = z < 0
        
        # Calculate arc center
        cx = self.current_pos[0] + i
        cy = self.current_pos[1] + j
        
        # Calculate start and end angles
        start_angle = math.atan2(self.current_pos[1] - cy, self.current_pos[0] - cx)
        end_angle = math.atan2(y - cy, x - cx)
        
        # Calculate radius
        radius = math.sqrt(i**2 + j**2)
        
        # Generate arc points (50 points per arc for smooth curves)
        num_points = 50
        if clockwise:
            angles = [start_angle - (start_angle - end_angle) * t / num_points for t in range(num_points + 1)]
        else:
            angles = [start_angle + (end_angle - start_angle) * t / num_points for t in range(num_points + 1)]
        
        for angle in angles:
            arc_x = cx + radius * math.cos(angle)
            arc_y = cy + radius * math.sin(angle)
            
            if is_cutting:
                self.pen.pendown()
                self.pen.pencolor("black")
            else:
                self.pen.penup()
            
            self.pen.goto(arc_x, arc_y)
        
        self.current_pos = [x, y, z]

if __name__ == "__main__":
    # Get G-code file path
    if len(sys.argv) > 1:
        gcode_file = sys.argv[1]
    else:
        # Default to first NC file in uploads folder
        uploads_dir = Path("backend/uploads")
        nc_files = list(uploads_dir.glob("*.nc"))
        if not nc_files:
            print("No .nc files found in backend/uploads/")
            sys.exit(1)
        gcode_file = str(nc_files[0])
    
    print(f"Visualizing: {gcode_file}")
    visualizer = GCodeVisualizer(gcode_file)
