// io.cpp
#include <Arduino.h>
#include "pins.h"

#define PWM_FREQ  20000
#define PWM_RES   10
#define PWM_CH    0

void io_init() {
    pinMode(PIN_OVERRIDE_SW, INPUT_PULLUP);
    pinMode(PIN_OVERRIDE_LED, OUTPUT);
    pinMode(PIN_LIMIT_LED, OUTPUT);

    digitalWrite(PIN_OVERRIDE_LED, LOW);
    digitalWrite(PIN_LIMIT_LED, LOW);

    // PWM setup
    ledcSetup(PWM_CH, PWM_FREQ, PWM_RES);
    ledcAttachPin(PIN_THROTTLE_OUT, PWM_CH);
}

float readThrottle() {
    int raw = analogRead(PIN_THROTTLE_IN);
    return raw / 4095.0f;
}

void writeThrottle(float v) {
    v = constrain(v, 0.0f, 1.0f);
    int duty = v * ((1 << PWM_RES) - 1);
    ledcWrite(PWM_CH, duty);
}

bool overrideActive() {
    return digitalRead(PIN_OVERRIDE_SW) == LOW;
}