# ThrottleLimiter

A safety system for brushless vehicle controllers that prevents fuse blowouts by dynamically limiting throttle input based on temperature and current curves.

## Overview

The ThrottleLimiter is an ESP32-based device that sits between your RC receiver and ESC (Electronic Speed Controller). It monitors motor temperature and current draw in real-time, applying configurable limits to throttle output to prevent overheating and fuse failure.

## Features

- **Real-time Monitoring**: Continuously monitors temperature and current
- **Configurable Curves**: 5-point temperature and current limit curves
- **Override Mode**: Manual override switch for emergency situations
- **Web Interface**: Configure curves and monitor telemetry via web browser
- **WiFi Access Point**: Built-in AP for easy configuration
- **LED Indicators**: Visual feedback for limit activation and override status
- **Slew Rate Limiting**: Smooth throttle transitions to prevent sudden loads

## Hardware Requirements

- ESP32-S3 development board
- Temperature sensor (PT1000)
- Current shunt sensor (ADS1115 ADC)
- Override switch
- Status LEDs
- RC receiver input/output connections

[<img src=".github/pcb.jpg" height="300"/>](.github/pcb.jpg)
[<img src=".github/schematic.png" height="300"/>](.github/schematic.png)

## Software Requirements

- PlatformIO IDE
- ESP32 Arduino framework

## Installation

1. Clone this repository
2. Open the `Firmware` folder in PlatformIO
3. Connect your ESP32-S3 board
4. Build and upload the firmware and filesystem image

## Usage

1. Power on the device - it creates a WiFi access point named "ThrottleLimiter"
2. Connect to the AP (password: password)
3. Open a web browser and navigate to the device's IP (displayed on serial)
4. Configure temperature and current limit curves via the web interface
5. Connect RC receiver and ESC according to pin definitions
6. The device will automatically limit throttle based on sensor readings

## Configuration

### Temperature Curve
Define 5 points mapping temperature (°C) to throttle limit (0.0-1.0)

### Current Curve
Define 5 points mapping current (A) to throttle limit (0.0-1.0)

### Override Switch
When activated, bypasses all limits for emergency situations

## Pin Configuration

See `pins.h` for current pin assignments:
- Temperature sensor input
- Current sensor (ADS1115 I2C)
- RC input/output
- Override switch and LEDs

[<img src=".github/board_layout.jpg" height="300"/>](.github/board_layout.jpg)

## Web Interface

The web interface provides:
- Real-time telemetry display
- Curve configuration
- System status monitoring

[<img src=".github/screenshot.png" height="300"/>](.github/screenshot.png)

## Safety Notes

- Always test limits in a safe environment
- Override mode should only be used when necessary
- Regularly check sensor calibration
- Ensure proper cooling for high-current applications

## References & Links
[<img src=".github/makerspace.webp" height="50" />](https://meninshedsmk.org.uk/makerspace) <br>
My Makerspace - For putting up with my antics :D