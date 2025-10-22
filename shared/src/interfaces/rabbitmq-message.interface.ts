export interface IRabbitMQMessage<T = any> {
  pattern: string;
  data: T;
  timestamp: Date;
}

export enum RabbitMQPattern {
  USER_CREATED = 'user.created',
  USER_UPDATED = 'user.updated',
  ORDER_CREATED = 'order.created',
  ORDER_UPDATED = 'order.updated',
  SEND_EMAIL = 'notification.send.email',
  SEND_WELCOME_EMAIL = 'notification.send.welcome',
  SEND_ORDER_CONFIRMATION = 'notification.send.order.confirmation',
}
