// 香烟自动售卖机 - Arduino控制代码
// 功能：接收串口指令，控制步进电机驱动传送带出货

#include <Stepper.h>
#include <AccelStepper.h>

// 步进电机参数
#define STEPPER_PIN1 8
#define STEPPER_PIN2 9
#define STEPPER_PIN3 10
#define STEPPER_PIN4 11
#define STEPS_PER_REVOLUTION 2048

// 传感器引脚
#define SENSOR_FRONT 2  // 前端传感器
#define SENSOR_BACK 3   // 后端传感器
#define SENSOR_DELIVERY 4 // 出货口传感器

// 继电器控制
#define RELAY_MOTOR 5   // 电机电源继电器

// 货位定义（每个货位对应的传送带移动距离）
#define POSITION_1 100   // 步数
#define POSITION_2 200
#define POSITION_3 300
#define POSITION_4 400
#define POSITION_5 500
#define POSITION_6 600
#define POSITION_7 700
#define POSITION_8 800
#define POSITION_9 900
#define POSITION_10 1000
#define POSITION_11 1100
#define POSITION_12 1200

// 创建步进电机对象
AccelStepper stepper(AccelStepper::FULL4WIRE, STEPPER_PIN1, STEPPER_PIN3, STEPPER_PIN2, STEPPER_PIN4);

// 系统状态
bool isDelivering = false;
int currentProduct = 0;
unsigned long deliveryStartTime = 0;

void setup() {
  // 初始化串口
  Serial.begin(9600);
  Serial.println("香烟售卖机初始化...");

  // 设置引脚模式
  pinMode(SENSOR_FRONT, INPUT_PULLUP);
  pinMode(SENSOR_BACK, INPUT_PULLUP);
  pinMode(SENSOR_DELIVERY, INPUT_PULLUP);
  pinMode(RELAY_MOTOR, OUTPUT);

  // 初始化步进电机
  stepper.setMaxSpeed(500);
  stepper.setAcceleration(200);

  // 初始化继电器（默认关闭）
  digitalWrite(RELAY_MOTOR, LOW);

  // 回到原点
  returnToOrigin();

  Serial.println("READY");
}

void loop() {
  // 处理串口命令
  if (Serial.available() > 0) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    processCommand(command);
  }

  // 更新步进电机
  stepper.run();

  // 检查出货状态
  checkDeliveryStatus();
}

// 处理串口命令
void processCommand(String command) {
  if (command.startsWith("DELIVER:")) {
    int productId = command.substring(8).toInt();

    if (productId >= 1 && productId <= 12) {
      deliverProduct(productId);
    } else {
      Serial.println("ERROR:Invalid product ID");
    }
  } else if (command == "STATUS") {
    sendStatus();
  } else if (command == "RESET") {
    resetSystem();
  } else if (command == "ORIGIN") {
    returnToOrigin();
  }
}

// 出货产品
void deliverProduct(int productId) {
  if (isDelivering) {
    Serial.println("ERROR:System busy");
    return;
  }

  isDelivering = true;
  currentProduct = productId;
  deliveryStartTime = millis();

  // 开启电机电源
  digitalWrite(RELAY_MOTOR, HIGH);
  delay(100);

  // 计算目标位置
  long targetPosition = getProductPosition(productId);

  // 移动到目标位置
  stepper.moveTo(targetPosition);

  Serial.println("DELIVERING:" + String(productId));
}

// 获取产品位置
long getProductPosition(int productId) {
  switch (productId) {
    case 1: return POSITION_1;
    case 2: return POSITION_2;
    case 3: return POSITION_3;
    case 4: return POSITION_4;
    case 5: return POSITION_5;
    case 6: return POSITION_6;
    case 7: return POSITION_7;
    case 8: return POSITION_8;
    case 9: return POSITION_9;
    case 10: return POSITION_10;
    case 11: return POSITION_11;
    case 12: return POSITION_12;
    default: return 0;
  }
}

// 检查出货状态
void checkDeliveryStatus() {
  if (!isDelivering) return;

  // 检查是否到达目标位置
  if (stepper.distanceToGo() == 0) {
    // 等待产品到达出货口
    delay(1000);

    // 检查出货口传感器
    if (digitalRead(SENSOR_DELIVERY) == LOW) {
      // 产品已到达出货口
      Serial.println("DELIVERED:" + String(currentProduct));

      // 等待取走产品
      waitForPickup();

    } else {
      // 出货失败
      Serial.println("ERROR:Delivery failed");
      isDelivering = false;
      currentProduct = 0;
      returnToOrigin();
    }
  }

  // 超时检查（30秒）
  if (millis() - deliveryStartTime > 30000) {
    Serial.println("ERROR:Delivery timeout");
    isDelivering = false;
    currentProduct = 0;
    returnToOrigin();
  }
}

// 等待取走产品
void waitForPickup() {
  unsigned long waitStart = millis();

  while (millis() - waitStart < 10000) { // 等待10秒
    if (digitalRead(SENSOR_DELIVERY) == HIGH) {
      // 产品已取走
      delay(1000);
      break;
    }
    delay(100);
  }

  // 返回原点
  returnToOrigin();

  // 关闭电机电源
  digitalWrite(RELAY_MOTOR, LOW);

  isDelivering = false;
  currentProduct = 0;
}

// 回到原点
void returnToOrigin() {
  stepper.moveTo(0);

  while (stepper.distanceToGo() != 0) {
    stepper.run();
  }

  Serial.println("ORIGIN_OK");
}

// 发送状态
void sendStatus() {
  Serial.println("STATUS:" + String(isDelivering ? "BUSY" : "READY"));
  Serial.println("PRODUCT:" + String(currentProduct));
  Serial.println("POSITION:" + String(stepper.currentPosition()));
}

// 重置系统
void resetSystem() {
  isDelivering = false;
  currentProduct = 0;
  digitalWrite(RELAY_MOTOR, LOW);
  returnToOrigin();
  Serial.println("RESET_OK");
}