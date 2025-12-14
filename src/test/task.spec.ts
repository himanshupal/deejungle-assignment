import { faker } from "@faker-js/faker";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { app } from "..";
import { dbClient, initializeDatabaseAndExecutePendingMigrations } from "../database/client";
import { TaskStatus, type Task } from "../database/entities/task";

describe("Task tests", () => {
  let authHeader: string;

  const getMockTaskData = () => ({
    title: faker.lorem.words(6),
    description: faker.lorem.paragraphs(),
    dueDate: faker.date.soon().toISOString(),
  });

  const createNewMockTask = (data: object) => {
    return request(app).post("/v1/tasks").set("Authorization", authHeader).send(data);
  };

  const updateMockTask = (id: string, data: object) => {
    return request(app).put(`/v1/tasks/${id}`).set("Authorization", authHeader).send(data);
  };

  const getMockTask = (id: string) => {
    return request(app).get(`/v1/tasks/${id}`).set("Authorization", authHeader);
  };

  const deleteMockTask = (id: string) => {
    return request(app).delete(`/v1/tasks/${id}`).set("Authorization", authHeader);
  };

  beforeAll(async () => {
    await initializeDatabaseAndExecutePendingMigrations();

    const response = await request(app).post("/v1/users/register").send({
      email: faker.internet.email(),
      password: faker.internet.password(),
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
    });

    authHeader = response.headers["authorization"]!;
  });

  afterAll(async () => {
    await dbClient.destroy();
  });

  it("Create new: unauthenticed user", async () => {
    const response = await request(app).post("/v1/tasks").send(getMockTaskData());
    expect(response.statusCode).toBe(401);
  });

  it("Create new: missing title is not allowed", async () => {
    const response = await createNewMockTask({
      ...getMockTaskData(),
      title: undefined,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body[0].path[0]).toMatch("title");
  });

  it("Create new: missing description is allowed", async () => {
    const taskData = {
      ...getMockTaskData(),
      description: undefined,
    };

    const response = await createNewMockTask(taskData);

    expect(response.statusCode).toBe(200);
    expect(response.body.id).toBeTruthy();
    expect(response.body.title).toBe(taskData.title);
    expect(response.body.dueDate).toBe(taskData.dueDate);
    expect(response.body.description).toBeFalsy();
    expect(response.body.status).toBe(0);
  });

  it("Create new: title should be less than 64 chars", async () => {
    const response = await createNewMockTask({
      ...getMockTaskData(),
      title: faker.lorem.sentence(25),
    });

    expect(response.statusCode).toBe(400);
    expect(response.body[0].path[0]).toMatch("title");
    expect(response.body[0].code).toMatch(/big/);
  });

  it("Create new: Past due date", async () => {
    const response = await createNewMockTask({
      ...getMockTaskData(),
      dueDate: faker.date.recent().toISOString(),
    });

    expect(response.statusCode).toBe(400);
    expect(response.body[0].path[0]).toMatch("dueDate");
    expect(response.body[0].message).toMatch(/future/);
  });

  it("Create new: valid data", async () => {
    const taskData = getMockTaskData();
    const response = await createNewMockTask(taskData);

    expect(response.statusCode).toBe(200);
    expect(response.body.id).toBeTruthy();
    expect(response.body.title).toBe(taskData.title);
    expect(response.body.dueDate).toBe(taskData.dueDate);
    expect(response.body.description).toBe(taskData.description);
    expect(response.body.status).toBe(0);
  });

  it("Get task details: unauthenticed", async () => {
    const createResponse = await createNewMockTask(getMockTaskData());
    expect(createResponse.statusCode).toBe(200);

    const response = await request(app).get(`/v1/tasks/${createResponse.body.id}`).send();
    expect(response.statusCode).toBe(401);
  });

  it("Get task details: not existing", async () => {
    const response = await getMockTask(randomUUID());
    expect(response.statusCode).toBe(404);
    expect(response.body).toMatchObject({ message: "Task not found!" });
  });

  it("Get task details: existing", async () => {
    const taskData = getMockTaskData();

    const createResponse = await createNewMockTask(taskData);
    expect(createResponse.statusCode).toBe(200);

    const response = await getMockTask(createResponse.body.id);

    expect(response.statusCode).toBe(200);
    expect(response.body.title).toBe(taskData.title);
    expect(response.body.description).toBe(taskData.description);
    expect(response.body.id).toBe(createResponse.body.id);
    expect(response.body.status).toBe(createResponse.body.status);
    // MySQL seems to be having some issues saving MS info
    expect(new Date(response.body.dueDate).getMilliseconds()).toBeCloseTo(
      new Date(createResponse.body.dueDate).getMilliseconds(),
      -1000
    );
  });

  it("Get task list: unauthenticed", async () => {
    const response = await request(app).get("/v1/tasks").send();
    expect(response.statusCode).toBe(401);
  });

  it("Get task list", async () => {
    const response = await request(app).get("/v1/tasks").send();
    expect(response.statusCode).toBe(401);
  });

  it("Get task list", async () => {
    const taskData = getMockTaskData();
    const taskCreateResponse = await createNewMockTask(taskData);

    const response = await request(app).get("/v1/tasks").set("Authorization", authHeader).send();

    expect(response.statusCode).toBe(200);
    expect(response.body.length).toBeTruthy();
    expect(response.body.find((task: Task) => task.id === taskCreateResponse.body.id)).toBeTruthy();
  });

  it("Get task list: multiple users", async () => {
    const taskData = getMockTaskData();
    const taskCreateResponse = await createNewMockTask(taskData);

    const response = await request(app).get("/v1/tasks").set("Authorization", authHeader).send();

    expect(response.statusCode).toBe(200);
    expect(response.body.length).toBeTruthy();
    expect(response.body.find((task: Task) => task.id === taskCreateResponse.body.id)).toBeTruthy();

    // Create new user & try to do same thing above, he should not be able to see that user's tasks
    {
      const registrationResponse = await request(app).post("/v1/users/register").send({
        email: faker.internet.email(),
        password: faker.internet.password(),
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
      });

      const authHeader = registrationResponse.headers["authorization"]!;

      const response = await request(app).get("/v1/tasks").set("Authorization", authHeader).send();

      expect(response.statusCode).toBe(200);
      expect(response.body.length).toBeFalsy();
      expect(response.body.find((task: Task) => task.id === taskCreateResponse.body.id)).toBeFalsy();
    }
  });

  it("Update task: unauthenticed", async () => {
    const taskCreateResponse = await createNewMockTask(getMockTaskData());

    const response = await request(app).put(`/v1/tasks/${taskCreateResponse.body.id}`).send();
    expect(response.statusCode).toBe(401);
  });

  it("Update task: not existing", async () => {
    const response = await updateMockTask(randomUUID(), { status: TaskStatus.IN_PROGRESS });
    expect(response.statusCode).toBe(404);
    expect(response.body).toMatchObject({ message: "Task not found!" });
  });

  it("Update task: empty body", async () => {
    const taskCreateResponse = await createNewMockTask(getMockTaskData());
    const response = await updateMockTask(taskCreateResponse.body.id, {});
    expect(response.statusCode).toBe(400);
    expect(response.body[0].message).toMatch(/must\sbe\sprovided/);
  });

  it("Update task: existing", async () => {
    const taskCreateResponse = await createNewMockTask(getMockTaskData());
    const response = await updateMockTask(taskCreateResponse.body.id, { status: TaskStatus.IN_PROGRESS });
    expect(response.statusCode).toBe(200);

    // Check updated status
    {
      const response = await getMockTask(taskCreateResponse.body.id);
      expect(response.body.status).toBe(TaskStatus.IN_PROGRESS);
    }
  });

  it("Delete task: unauthenticed", async () => {
    const taskCreateResponse = await createNewMockTask(getMockTaskData());
    const response = await request(app).delete(`/v1/tasks/${taskCreateResponse.body.id}`).send();
    expect(response.statusCode).toBe(401);
  });

  it("Delete task: not existing", async () => {
    const response = await deleteMockTask(randomUUID());
    expect(response.statusCode).toBe(404);
    expect(response.body).toMatchObject({ message: "Task not found!" });
  });

  it("Delete task: existing", async () => {
    const taskCreateResponse = await createNewMockTask(getMockTaskData());
    const response = await deleteMockTask(taskCreateResponse.body.id);
    expect(response.statusCode).toBe(200);

    // Check if task is still available; it shouldn't be
    {
      const response = await getMockTask(taskCreateResponse.body.id);
      expect(response.statusCode).toBe(404);
      expect(response.body).toMatchObject({ message: "Task not found!" });
    }
  });
});
