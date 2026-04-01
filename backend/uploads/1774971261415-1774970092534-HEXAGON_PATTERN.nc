; Hexagon Pattern
G21          ; Metric
G90          ; Absolute
G00 X60 Y20 Z10

M3 S3100     ; Spindle on
G04 P500

G01 Z-3 F100

G01 X80 Y35  ; Vertex 1
G01 X80 Y65  ; Vertex 2
G01 X60 Y80  ; Vertex 3
G01 X40 Y65  ; Vertex 4
G01 X40 Y35  ; Vertex 5
G01 X60 Y20  ; Back to start

G00 Z5

; Safe retract
G0 X0 Y0
M5
M30
%
