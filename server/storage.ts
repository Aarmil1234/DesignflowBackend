import { 
  type User, type InsertUser,
  type Product, type InsertProduct,
  type Order, type InsertOrder,
  type Activity, type InsertActivity,
  type ApiEndpoint, type InsertApiEndpoint,
  type SystemLog, type InsertSystemLog,
  type SystemHealth, type InsertSystemHealth
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getUsers(page?: number, limit?: number, search?: string, role?: string): Promise<{ users: User[]; total: number }>;

  // Products
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  getProducts(page?: number, limit?: number, search?: string, category?: string): Promise<{ products: Product[]; total: number }>;

  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order | undefined>;
  deleteOrder(id: string): Promise<boolean>;
  getOrders(page?: number, limit?: number, status?: string): Promise<{ orders: Order[]; total: number }>;

  // Activities
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivities(limit?: number): Promise<Activity[]>;

  // API Endpoints
  getApiEndpoints(): Promise<ApiEndpoint[]>;
  updateApiEndpoint(path: string, endpoint: Partial<InsertApiEndpoint>): Promise<ApiEndpoint | undefined>;

  // System Logs
  createSystemLog(log: InsertSystemLog): Promise<SystemLog>;
  getSystemLogs(level?: string, limit?: number): Promise<SystemLog[]>;
  clearSystemLogs(): Promise<boolean>;

  // System Health
  updateSystemHealth(health: InsertSystemHealth): Promise<SystemHealth>;
  getSystemHealth(): Promise<SystemHealth | undefined>;

  // Analytics
  getStats(): Promise<{
    totalUsers: number;
    activeOrders: number;
    totalRevenue: number;
    growthRate: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private activities: Activity[] = [];
  private apiEndpoints: Map<string, ApiEndpoint> = new Map();
  private systemLogs: SystemLog[] = [];
  private systemHealth: SystemHealth | undefined;

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Create initial admin user
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      email: "admin@designflow.com",
      password: "admin123", // In production, this should be hashed
      role: "admin",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Initialize API endpoints
    const endpoints: ApiEndpoint[] = [
      { id: randomUUID(), path: "/api/users", method: "GET", status: "active", responseTime: 45, lastChecked: new Date() },
      { id: randomUUID(), path: "/api/products", method: "GET", status: "active", responseTime: 32, lastChecked: new Date() },
      { id: randomUUID(), path: "/api/orders", method: "GET", status: "maintenance", responseTime: 0, lastChecked: new Date() },
      { id: randomUUID(), path: "/api/analytics", method: "GET", status: "active", responseTime: 128, lastChecked: new Date() },
      { id: randomUUID(), path: "/api/auth", method: "POST", status: "active", responseTime: 78, lastChecked: new Date() },
      { id: randomUUID(), path: "/api/export", method: "GET", status: "error", responseTime: 0, lastChecked: new Date() },
    ];
    endpoints.forEach(endpoint => this.apiEndpoints.set(endpoint.path, endpoint));

    // Initialize system health
    this.systemHealth = {
      id: randomUUID(),
      cpuUsage: "34.2",
      memoryUsage: "67.8",
      activeConnections: 1247,
      updatedAt: new Date(),
    };
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    
    // Log activity
    await this.createActivity({
      type: "user_created",
      description: `New user registered: ${user.username}`,
      userId: user.id,
    });
    
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...updateData, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getUsers(page = 1, limit = 10, search?: string, role?: string): Promise<{ users: User[]; total: number }> {
    let users = Array.from(this.users.values());

    if (search) {
      users = users.filter(user => 
        user.username.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (role) {
      users = users.filter(user => user.role === role);
    }

    const total = users.length;
    const startIndex = (page - 1) * limit;
    const paginatedUsers = users.slice(startIndex, startIndex + limit);

    return { users: paginatedUsers, total };
  }

  // Products
  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...insertProduct,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updateData: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    const updatedProduct = { ...product, ...updateData, updatedAt: new Date() };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  async getProducts(page = 1, limit = 10, search?: string, category?: string): Promise<{ products: Product[]; total: number }> {
    let products = Array.from(this.products.values());

    if (search) {
      products = products.filter(product => 
        product.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category) {
      products = products.filter(product => product.category === category);
    }

    const total = products.length;
    const startIndex = (page - 1) * limit;
    const paginatedProducts = products.slice(startIndex, startIndex + limit);

    return { products: paginatedProducts, total };
  }

  // Orders
  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.orders.set(id, order);

    // Log activity
    await this.createActivity({
      type: "order_created",
      description: `New order received: $${order.total}`,
      userId: order.userId,
    });

    return order;
  }

  async updateOrder(id: string, updateData: Partial<InsertOrder>): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder = { ...order, ...updateData, updatedAt: new Date() };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async deleteOrder(id: string): Promise<boolean> {
    return this.orders.delete(id);
  }

  async getOrders(page = 1, limit = 10, status?: string): Promise<{ orders: Order[]; total: number }> {
    let orders = Array.from(this.orders.values());

    if (status) {
      orders = orders.filter(order => order.status === status);
    }

    const total = orders.length;
    const startIndex = (page - 1) * limit;
    const paginatedOrders = orders.slice(startIndex, startIndex + limit);

    return { orders: paginatedOrders, total };
  }

  // Activities
  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const activity: Activity = {
      ...insertActivity,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.activities.unshift(activity);
    
    // Keep only last 100 activities
    if (this.activities.length > 100) {
      this.activities = this.activities.slice(0, 100);
    }
    
    return activity;
  }

  async getActivities(limit = 10): Promise<Activity[]> {
    return this.activities.slice(0, limit);
  }

  // API Endpoints
  async getApiEndpoints(): Promise<ApiEndpoint[]> {
    return Array.from(this.apiEndpoints.values());
  }

  async updateApiEndpoint(path: string, updateData: Partial<InsertApiEndpoint>): Promise<ApiEndpoint | undefined> {
    const endpoint = this.apiEndpoints.get(path);
    if (!endpoint) return undefined;

    const updatedEndpoint = { ...endpoint, ...updateData, lastChecked: new Date() };
    this.apiEndpoints.set(path, updatedEndpoint);
    return updatedEndpoint;
  }

  // System Logs
  async createSystemLog(insertLog: InsertSystemLog): Promise<SystemLog> {
    const log: SystemLog = {
      ...insertLog,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.systemLogs.unshift(log);
    
    // Keep only last 1000 logs
    if (this.systemLogs.length > 1000) {
      this.systemLogs = this.systemLogs.slice(0, 1000);
    }
    
    return log;
  }

  async getSystemLogs(level?: string, limit = 50): Promise<SystemLog[]> {
    let logs = this.systemLogs;
    
    if (level) {
      logs = logs.filter(log => log.level === level);
    }
    
    return logs.slice(0, limit);
  }

  async clearSystemLogs(): Promise<boolean> {
    this.systemLogs = [];
    return true;
  }

  // System Health
  async updateSystemHealth(insertHealth: InsertSystemHealth): Promise<SystemHealth> {
    const health: SystemHealth = {
      ...insertHealth,
      id: this.systemHealth?.id || randomUUID(),
      updatedAt: new Date(),
    };
    this.systemHealth = health;
    return health;
  }

  async getSystemHealth(): Promise<SystemHealth | undefined> {
    return this.systemHealth;
  }

  // Analytics
  async getStats(): Promise<{ totalUsers: number; activeOrders: number; totalRevenue: number; growthRate: number }> {
    const totalUsers = this.users.size;
    const activeOrders = Array.from(this.orders.values()).filter(order => order.status === "pending").length;
    const totalRevenue = Array.from(this.orders.values()).reduce((sum, order) => sum + parseFloat(order.total), 0);
    const growthRate = 12.5; // Mock growth rate

    return { totalUsers, activeOrders, totalRevenue, growthRate };
  }
}

export const storage = new MemStorage();
