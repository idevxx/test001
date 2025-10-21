import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(__dirname, '../data');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export class FileStore<T> {
  private filePath: string;

  constructor(fileName: string) {
    this.filePath = path.join(DATA_DIR, fileName);
    this.initFile();
  }

  private initFile(): void {
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  read(): T[] {
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  write(data: T[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  add(item: T): T {
    const data = this.read();
    data.push(item);
    this.write(data);
    return item;
  }

  update(predicate: (item: T) => boolean, updates: Partial<T>): T | null {
    const data = this.read();
    const index = data.findIndex(predicate);
    if (index !== -1) {
      data[index] = { ...data[index], ...updates };
      this.write(data);
      return data[index];
    }
    return null;
  }

  delete(predicate: (item: T) => boolean): boolean {
    const data = this.read();
    const newData = data.filter(item => !predicate(item));
    if (newData.length !== data.length) {
      this.write(newData);
      return true;
    }
    return false;
  }

  findOne(predicate: (item: T) => boolean): T | undefined {
    const data = this.read();
    return data.find(predicate);
  }

  findMany(predicate: (item: T) => boolean): T[] {
    const data = this.read();
    return data.filter(predicate);
  }
}
