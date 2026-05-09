#pragma once

extern float tempX[5];
extern float tempY[5];

extern float currX[5];
extern float currY[5];

float mapLimiter(float temp, float current);

void map_setTempPoint(int i, float v);
void map_setCurrPoint(int i, float v);

void map_load();
void map_save();