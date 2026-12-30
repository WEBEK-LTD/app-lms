#version 460 core
#include <flutter/runtime_effect.glsl>
precision highp float;
uniform vec2 uSize;
out vec4 o;
void main() { o = vec4(FlutterFragCoord().xy / uSize, 0., 1.); }
