// Node server for Lab 5, Lab 6, and the Kambaz APIs.
// Mongo is used only when DATABASE_CONNECTION_STRING is set.
import cors from "cors";
import express from "express";
import { connectDb, mongoStatus } from "./db.js";
import * as data from "./data.js";
import { seed } from "./data.js";
import * as pazza from "./pazza.js";
import * as openApp from "./open.js";

const assignment = {
  id: 1,
  title: "NodeJS Assignment",
  description: "Create a NodeJS server with ExpressJS",
  due: "2021-10-05",
  completed: false,
  score: 0,
};

const mod = {
  id: "M101",
  name: "Introduction to Rocket Propulsion",
  description: "Basic principles of rocket propulsion.",
  course: "RS101",
};

const num = (value) => Number(value);

const calc = (operation, a, b) => {
  if (operation === "add") return a + b;
  if (operation === "subtract") return a - b;
  if (operation === "multiply") return a * b;
  if (operation === "divide") return a / b;
  return 0;
};

const userIdFrom = (body) => body?.userId || body?.user || body?._id;

const app = express();
app.use(cors());
app.use(express.json());

const wrap = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

app.get("/", (req, res) => {
  res.send("Kambaz Node Server");
});

app.get("/lab5/welcome", (req, res) => {
  res.send("Welcome to Lab 5");
});

app.get("/lab5/add/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) + num(req.params.b)));
});

app.get("/lab5/subtract/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) - num(req.params.b)));
});

app.get("/lab5/multiply/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) * num(req.params.b)));
});

app.get("/lab5/divide/:a/:b", (req, res) => {
  res.send(String(num(req.params.a) / num(req.params.b)));
});

app.get("/lab5/calculator", (req, res) => {
  const { a, b, operation } = req.query;
  res.send(String(calc(String(operation), num(a), num(b))));
});

app.get("/lab5/assignment", (req, res) => {
  res.json(assignment);
});

app.get("/lab5/assignment/title", (req, res) => {
  res.json(assignment.title);
});

app.get("/lab5/module", (req, res) => {
  res.json(mod);
});

app.get("/lab5/module/name", (req, res) => {
  res.json(mod.name);
});

app.get("/lab5/todos", (req, res) => {
  res.json([
    { id: 1, title: "Task 1", completed: false, description: "First todo" },
    { id: 2, title: "Task 2", completed: true, description: "Second todo" },
    { id: 3, title: "Task 3", completed: false, description: "Third todo" },
    { id: 4, title: "Task 4", completed: true, description: "Fourth todo" },
  ].filter((todo) => {
    if (req.query.completed === undefined) return true;
    return todo.completed === (req.query.completed === "true");
  }));
});

app.get("/lab5/todos/:id", (req, res) => {
  const todos = [
    { id: 1, title: "Task 1", completed: false, description: "First todo" },
    { id: 2, title: "Task 2", completed: true, description: "Second todo" },
    { id: 3, title: "Task 3", completed: false, description: "Third todo" },
    { id: 4, title: "Task 4", completed: true, description: "Fourth todo" },
  ];
  const todo = todos.find((item) => String(item.id) === req.params.id);
  if (!todo) {
    res.status(404).send("Todo not found");
    return;
  }
  res.json(todo);
});

const registerLab6 = (prefix) => {
  app.get(`${prefix}/status`, (req, res) => {
    res.json(mongoStatus());
  });

  app.get(
    `${prefix}/todos`,
    wrap(async (req, res) => {
      res.json(await data.listTodos(req.query.completed));
    }),
  );

  app.get(
    `${prefix}/todos/:id`,
    wrap(async (req, res) => {
      const todo = await data.getTodo(req.params.id);
      if (!todo) {
        res.status(404).send("Todo not found");
        return;
      }
      res.json(todo);
    }),
  );

  app.post(
    `${prefix}/todos`,
    wrap(async (req, res) => {
      res.json(await data.createTodo(req.body));
    }),
  );

  app.put(
    `${prefix}/todos/:id`,
    wrap(async (req, res) => {
      const todo = await data.updateTodo(req.params.id, req.body);
      if (!todo) {
        res.status(404).send("Todo not found");
        return;
      }
      res.json(todo);
    }),
  );

  app.delete(
    `${prefix}/todos/:id`,
    wrap(async (req, res) => {
      await data.deleteTodo(req.params.id);
      res.sendStatus(200);
    }),
  );
};

registerLab6("/lab6");
registerLab6("/api/lab6");

app.post(
  "/api/users/signup",
  wrap(async (req, res) => {
    const result = await data.createUser(req.body);
    if (!result.created) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    res.json(result.user);
  }),
);

app.post(
  "/api/users/signin",
  wrap(async (req, res) => {
    const user = await data.signin(req.body?.username, req.body?.password);
    if (!user) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }
    res.json(user);
  }),
);

app.get(
  "/api/users",
  wrap(async (req, res) => {
    res.json(await data.listUsers(req.query.role, req.query.name));
  }),
);

app.post(
  "/api/users",
  wrap(async (req, res) => {
    const result = await data.createUser(req.body);
    if (!result.created) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    res.json(result.user);
  }),
);

app.get(
  "/api/users/:id",
  wrap(async (req, res) => {
    const user = await data.getUser(req.params.id);
    if (!user) {
      res.status(404).send("User not found");
      return;
    }
    res.json(user);
  }),
);

app.put(
  "/api/users/:id",
  wrap(async (req, res) => {
    res.json((await data.updateUser(req.params.id, req.body)) ?? {});
  }),
);

app.delete(
  "/api/users/:id",
  wrap(async (req, res) => {
    await data.deleteUser(req.params.id);
    res.sendStatus(200);
  }),
);

app.get(
  "/api/courses",
  wrap(async (req, res) => {
    res.json(await data.listCourses());
  }),
);

app.post(
  "/api/courses",
  wrap(async (req, res) => {
    res.json(await data.createCourse(req.body));
  }),
);

app.put(
  "/api/courses/:id",
  wrap(async (req, res) => {
    res.json((await data.updateCourse(req.params.id, req.body)) ?? {});
  }),
);

app.delete(
  "/api/courses/:id",
  wrap(async (req, res) => {
    await data.deleteCourse(req.params.id);
    res.sendStatus(200);
  }),
);

app.get(
  "/api/courses/:courseId/modules",
  wrap(async (req, res) => {
    res.json(await data.listModules(req.params.courseId));
  }),
);

app.post(
  "/api/courses/:courseId/modules",
  wrap(async (req, res) => {
    res.json(await data.createModule(req.params.courseId, req.body));
  }),
);

app.put(
  "/api/modules/:id",
  wrap(async (req, res) => {
    res.json((await data.updateModule(req.params.id, req.body)) ?? {});
  }),
);

app.delete(
  "/api/modules/:id",
  wrap(async (req, res) => {
    await data.deleteModule(req.params.id);
    res.sendStatus(200);
  }),
);

app.get(
  "/api/courses/:courseId/assignments",
  wrap(async (req, res) => {
    res.json(await data.listAssignments(req.params.courseId));
  }),
);

app.post(
  "/api/courses/:courseId/assignments",
  wrap(async (req, res) => {
    res.json(await data.createAssignment(req.params.courseId, req.body));
  }),
);

app.put(
  "/api/assignments/:id",
  wrap(async (req, res) => {
    res.json((await data.updateAssignment(req.params.id, req.body)) ?? {});
  }),
);

app.delete(
  "/api/assignments/:id",
  wrap(async (req, res) => {
    await data.deleteAssignment(req.params.id);
    res.sendStatus(200);
  }),
);

app.get(
  "/api/courses/:courseId/users",
  wrap(async (req, res) => {
    res.json(await data.usersInCourse(req.params.courseId));
  }),
);

app.post(
  "/api/users/:userId/courses/:courseId",
  wrap(async (req, res) => {
    res.json(await data.enroll(req.params.userId, req.params.courseId));
  }),
);

app.delete(
  "/api/users/:userId/courses/:courseId",
  wrap(async (req, res) => {
    await data.unenroll(req.params.userId, req.params.courseId);
    res.sendStatus(200);
  }),
);

app.post(
  "/api/courses/:courseId/users/:userId",
  wrap(async (req, res) => {
    res.json(await data.enroll(req.params.userId, req.params.courseId));
  }),
);

app.delete(
  "/api/courses/:courseId/users/:userId",
  wrap(async (req, res) => {
    await data.unenroll(req.params.userId, req.params.courseId);
    res.sendStatus(200);
  }),
);

app.post(
  "/api/courses/:courseId/enroll",
  wrap(async (req, res) => {
    res.json(await data.enroll(userIdFrom(req.body), req.params.courseId));
  }),
);

app.delete(
  "/api/courses/:courseId/enroll",
  wrap(async (req, res) => {
    await data.unenroll(userIdFrom(req.body) || req.query.userId, req.params.courseId);
    res.sendStatus(200);
  }),
);

app.post(
  "/api/enrollments",
  wrap(async (req, res) => {
    const userId = req.body?.user || req.body?.userId;
    const courseId = req.body?.course || req.body?.courseId;
    res.json(await data.enroll(userId, courseId));
  }),
);

app.delete(
  "/api/enrollments/:userId/:courseId",
  wrap(async (req, res) => {
    await data.unenroll(req.params.userId, req.params.courseId);
    res.sendStatus(200);
  }),
);

app.get(
  "/api/users/:id/courses",
  wrap(async (req, res) => {
    res.json(await data.coursesForUser(req.params.id));
  }),
);

app.get(
  "/api/courses/:courseId/quizzes",
  wrap(async (req, res) => {
    res.json(await data.listQuizzes(req.params.courseId));
  }),
);

app.post(
  "/api/courses/:courseId/quizzes",
  wrap(async (req, res) => {
    res.json(await data.createQuiz(req.params.courseId));
  }),
);

app.get(
  "/api/quizzes/:id",
  wrap(async (req, res) => {
    const quiz = await data.getQuiz(req.params.id);
    if (!quiz) {
      res.status(404).send("Quiz not found");
      return;
    }
    res.json(quiz);
  }),
);

app.put(
  "/api/quizzes/:id",
  wrap(async (req, res) => {
    res.json((await data.updateQuiz(req.params.id, req.body)) ?? {});
  }),
);

app.delete(
  "/api/quizzes/:id",
  wrap(async (req, res) => {
    await data.deleteQuiz(req.params.id);
    res.sendStatus(200);
  }),
);

app.get(
  "/api/quizzes/:id/attempts",
  wrap(async (req, res) => {
    res.json(await data.listAttempts(req.params.id, req.query.user));
  }),
);

app.post(
  "/api/quizzes/:id/attempts",
  wrap(async (req, res) => {
    const result = await data.createAttempt(req.params.id, req.body);
    if (result.error) {
      res.status(400).json(result);
      return;
    }
    res.json(result.attempt);
  }),
);

const sendPazza = (res, result, missing = "Not found") => {
  if (!result) {
    res.status(404).json({ message: missing });
    return;
  }
  if (result.error) {
    res.status(400).json({ message: result.error });
    return;
  }
  res.json(result.post || result);
};

app.get(
  "/api/courses/:courseId/pazza",
  wrap(async (req, res) => {
    res.json(
      await pazza.pazzaBoard(req.params.courseId, req.query.user, req.query.role),
    );
  }),
);

app.post(
  "/api/courses/:courseId/pazza/posts",
  wrap(async (req, res) => {
    sendPazza(res, await pazza.createPost(req.params.courseId, req.body));
  }),
);

app.put(
  "/api/pazza/posts/:id",
  wrap(async (req, res) => {
    sendPazza(res, await pazza.updatePost(req.params.id, req.body));
  }),
);

app.delete(
  "/api/pazza/posts/:id",
  wrap(async (req, res) => {
    const ok = await pazza.deletePost(req.params.id, req.body);
    if (!ok) {
      res.status(400).json({ message: "Not allowed" });
      return;
    }
    res.sendStatus(204);
  }),
);

app.post(
  "/api/pazza/posts/:id/view",
  wrap(async (req, res) => {
    const post = await pazza.viewPost(req.params.id, req.body?.user);
    if (!post) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json(post);
  }),
);

app.post(
  "/api/pazza/posts/:id/answers",
  wrap(async (req, res) => {
    sendPazza(res, await pazza.addAnswer(req.params.id, req.body));
  }),
);

app.put(
  "/api/pazza/posts/:id/answers/:answerId",
  wrap(async (req, res) => {
    sendPazza(res, await pazza.updateAnswer(req.params.id, req.params.answerId, req.body));
  }),
);

app.delete(
  "/api/pazza/posts/:id/answers/:answerId",
  wrap(async (req, res) => {
    sendPazza(res, await pazza.deleteAnswer(req.params.id, req.params.answerId, req.body));
  }),
);

app.post(
  "/api/pazza/posts/:id/followups",
  wrap(async (req, res) => {
    sendPazza(res, await pazza.addFollowup(req.params.id, req.body));
  }),
);

app.put(
  "/api/pazza/posts/:id/followups/:followupId",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.updateFollowup(req.params.id, req.params.followupId, req.body),
    );
  }),
);

app.delete(
  "/api/pazza/posts/:id/followups/:followupId",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.deleteFollowup(req.params.id, req.params.followupId, req.body),
    );
  }),
);

app.post(
  "/api/pazza/posts/:id/followups/:followupId/replies",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.addReply(req.params.id, req.params.followupId, req.body),
    );
  }),
);

app.put(
  "/api/pazza/posts/:id/followups/:followupId/replies/:replyId",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.updateReply(
        req.params.id,
        req.params.followupId,
        req.params.replyId,
        req.body,
      ),
    );
  }),
);

app.delete(
  "/api/pazza/posts/:id/followups/:followupId/replies/:replyId",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.deleteReply(
        req.params.id,
        req.params.followupId,
        req.params.replyId,
        req.body,
      ),
    );
  }),
);

app.post(
  "/api/pazza/posts/:id/followups/:followupId/replies/:replyId/replies",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.addNestedReply(
        req.params.id,
        req.params.followupId,
        req.params.replyId,
        req.body,
      ),
    );
  }),
);

app.put(
  "/api/pazza/posts/:id/followups/:followupId/replies/:replyId/replies/:nestedId",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.updateNestedReply(
        req.params.id,
        req.params.followupId,
        req.params.replyId,
        req.params.nestedId,
        req.body,
      ),
    );
  }),
);

app.delete(
  "/api/pazza/posts/:id/followups/:followupId/replies/:replyId/replies/:nestedId",
  wrap(async (req, res) => {
    sendPazza(
      res,
      await pazza.deleteNestedReply(
        req.params.id,
        req.params.followupId,
        req.params.replyId,
        req.params.nestedId,
        req.body,
      ),
    );
  }),
);

app.post(
  "/api/courses/:courseId/pazza/folders",
  wrap(async (req, res) => {
    const result = await pazza.addFolder(req.params.courseId, req.body);
    if (result.error) {
      res.status(400).json({ message: result.error });
      return;
    }
    res.json(result.folder);
  }),
);

app.put(
  "/api/pazza/folders/:id",
  wrap(async (req, res) => {
    const result = await pazza.renameFolder(req.params.id, req.body);
    if (!result) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    if (result.error) {
      res.status(400).json({ message: result.error });
      return;
    }
    res.json(result.folder);
  }),
);

app.delete(
  "/api/pazza/folders",
  wrap(async (req, res) => {
    const result = await pazza.deleteFolders(req.body?.ids, req.body);
    if (result.error) {
      res.status(400).json({ message: result.error });
      return;
    }
    res.sendStatus(204);
  }),
);

const sendOpen = (res, result) => {
  if (!result) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  if (result.error) {
    res.status(400).json({ message: result.error });
    return;
  }
  res.json(result.user || result.review || result.bookmark || result.follow || result);
};

app.post(
  "/api/open/register",
  wrap(async (req, res) => {
    sendOpen(res, await openApp.register(req.body));
  }),
);

app.post(
  "/api/open/login",
  wrap(async (req, res) => {
    const result = await openApp.login(req.body);
    if (result.error) {
      res.status(401).json({ message: result.error });
      return;
    }
    res.json(result.user);
  }),
);

app.get(
  "/api/open/home",
  wrap(async (req, res) => {
    res.json(await openApp.home(req.query.user));
  }),
);

app.get(
  "/api/open/search",
  wrap(async (req, res) => {
    res.json(await openApp.searchMovies(req.query.criteria || req.query.term));
  }),
);

app.get(
  "/api/open/movies/:id",
  wrap(async (req, res) => {
    const movie = await openApp.movieDetails(req.params.id);
    if (!movie) {
      res.status(404).json({ message: "Song not found" });
      return;
    }
    const bundle = await openApp.movieBundle(req.params.id);
    const saved = req.query.user
      ? await openApp.bookmarksFor(req.query.user, req.params.id)
      : false;
    res.json({ movie, reviews: bundle.reviews, saved });
  }),
);

app.get(
  "/api/open/users/:id",
  wrap(async (req, res) => {
    const profile = await openApp.getProfile(req.params.id, req.query.viewer);
    if (!profile) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json(profile);
  }),
);

app.put(
  "/api/open/users/:id",
  wrap(async (req, res) => {
    sendOpen(res, await openApp.updateProfile(req.params.id, req.body));
  }),
);

app.get(
  "/api/open/reviews",
  wrap(async (req, res) => {
    res.json(await openApp.listReviews());
  }),
);

app.post(
  "/api/open/reviews",
  wrap(async (req, res) => {
    sendOpen(res, await openApp.addReview(req.body));
  }),
);

app.delete(
  "/api/open/reviews/:id",
  wrap(async (req, res) => {
    const result = await openApp.deleteReview(req.params.id, req.body);
    if (!result) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    if (result.error) {
      res.status(400).json({ message: result.error });
      return;
    }
    res.sendStatus(204);
  }),
);

app.post(
  "/api/open/bookmarks",
  wrap(async (req, res) => {
    sendOpen(res, await openApp.addBookmark(req.body));
  }),
);

app.delete(
  "/api/open/bookmarks/:movieId",
  wrap(async (req, res) => {
    await openApp.removeBookmark(req.params.movieId, req.body?.user);
    res.sendStatus(204);
  }),
);

app.post(
  "/api/open/follows",
  wrap(async (req, res) => {
    sendOpen(res, await openApp.follow(req.body));
  }),
);

app.delete(
  "/api/open/follows/:id",
  wrap(async (req, res) => {
    await openApp.unfollow(req.body?.user, req.params.id);
    res.sendStatus(204);
  }),
);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const port = process.env.PORT || 4000;

connectDb()
  .then(() => seed())
  .catch((err) => {
    console.error("Mongo connection failed", err.message);
  })
  .finally(() => {
    app.listen(port, () => {
      console.log(`Kambaz server listening on ${port}`);
    });
  });
