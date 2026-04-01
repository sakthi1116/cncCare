; Perfect Regular Hexagon Pattern
; Center: (50, 50), Circumradius: 30mm
; Six vertices at 60-degree intervals

G21          ; Metric
G90          ; Absolute
G0 X50 Y50 Z10

M3 S3100     ; Spindle
G04 P500

; Move to first vertex (right)
G0 Z5
G01 Z-3 F120

; Hexagon vertices in order (regular hexagon, radius 30)
G01 X80 Y50 F120   ; Vertex 1 (0°)
G01 X65 Y76 F120   ; Vertex 2 (60°)
G01 X35 Y76 F120   ; Vertex 3 (120°)
G01 X20 Y50 F120   ; Vertex 4 (180°)
G01 X35 Y24 F120   ; Vertex 5 (240°)
G01 X65 Y24 F120   ; Vertex 6 (300°)
G01 X80 Y50 F120   ; Close hexagon back to start

; Center hole - perfect circle (radius 12, center at 50,50)
G01 X62 Y50 F120   ; Move to start of circle at right
G02 X50 Y62 I-12 J0 F120   ; Quarter circle up
G02 X38 Y50 I0 J-12 F120   ; Quarter circle left
G02 X50 Y38 I12 J0 F120    ; Quarter circle down
G02 X62 Y50 I0 J12 F120    ; Quarter circle right back to start

; Safe retract
G0 Z10
G0 X0 Y0
M5
M30
%
