#pragma once
#include <stdbool.h>

void io_init();
float readThrottle();
void writeThrottle(float);
bool overrideActive();