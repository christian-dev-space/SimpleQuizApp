"use client";

import { useEffect, useState } from "react";

export default function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState(null);
  const [answerClicked, setAnswerClicked] = useState(false);
  const [showScore, setShowScore] = useState(false);
  const [timer, setTimer] = useState(10);
  const [loading, setLoading] = useState(false);

  const [quizStarted, setQuizStarted] = useState(false);
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");

  const categories = [
    { id: "", name: "Any Category" },
    { id: 9, name: "General Knowledge" },
    { id: 17, name: "Science & Nature" },
    { id: 21, name: "Sports" },
    { id: 23, name: "History" },
    { id: 22, name: "Geography" },
  ];

  const difficulties = ["easy", "medium", "hard"];

  // Fetch questions when quiz starts
  useEffect(() => {
    if (!quizStarted) return;

    async function fetchQuestions() {
      setLoading(true);
      let url = `https://opentdb.com/api.php?amount=5&type=multiple`;
      if (category) url += `&category=${category}`;
      if (difficulty) url += `&difficulty=${difficulty}`;

      const res = await fetch(url);
      const data = await res.json();

      const formattedQuestions = data.results.map((q) => {
        const answers = [...q.incorrect_answers];
        const randomIndex = Math.floor(Math.random() * 4);
        answers.splice(randomIndex, 0, q.correct_answer);

        return {
          questionText: decodeHTML(q.question),
          answerOptions: answers.map((ans) => ({
            answerText: decodeHTML(ans),
            isCorrect: ans === q.correct_answer,
          })),
        };
      });

      setQuestions(formattedQuestions);
      setLoading(false);
    }

    fetchQuestions();
  }, [quizStarted]);

  // Timer countdown
  useEffect(() => {
    if (answerClicked || showScore || loading || !quizStarted) return;

    if (timer === 0) {
      handleNext(false, null, true);
    }

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer, answerClicked, showScore, loading, quizStarted]);

  useEffect(() => {
    setTimer(10);
  }, [currentQuestion]);

  const handleNext = (isCorrect, index, timedOut = false) => {
    if (answerClicked) return;

    setAnswerClicked(true);
    setSelectedAnswerIndex(index);

    if (!timedOut && isCorrect) {
      setScore(score + 1);
    }

    setTimeout(() => {
      const next = currentQuestion + 1;
      if (next < questions.length) {
        setCurrentQuestion(next);
        setSelectedAnswerIndex(null);
        setAnswerClicked(false);
      } else {
        setShowScore(true);
      }
    }, 1500);
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswerIndex(null);
    setAnswerClicked(false);
    setShowScore(false);
    setQuizStarted(false);
    setQuestions([]);
    setCategory("");
    setDifficulty("");
  };

  const decodeHTML = (html) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  const startQuiz = () => {
    if (!category && !difficulty) {
      if (!confirm("Start quiz with default settings?")) return;
    }
    setQuizStarted(true);
  };

  // Setup screen
  if (!quizStarted) {
    return (
      <div className="max-w-xl mx-auto mt-20 p-6 bg-white rounded-lg shadow-md font-sans">
        <h2 className="text-2xl font-bold mb-4 text-center">Setup Quiz</h2>

        <div className="mb-4">
          <label className="block font-medium mb-1">Select Category:</label>
          <select
            className="w-full border border-gray-300 rounded-md px-4 py-2"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="block font-medium mb-1">Select Difficulty:</label>
          <select
            className="w-full border border-gray-300 rounded-md px-4 py-2"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="">Any Difficulty</option>
            {difficulties.map((diff) => (
              <option key={diff} value={diff}>
                {diff.charAt(0).toUpperCase() + diff.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={startQuiz}
          className="w-full bg-blue-500 text-white py-3 rounded-md hover:bg-blue-600 transition"
        >
          Start Quiz
        </button>
      </div>
    );
  }

  // Loading state or if question data not ready
  if (
    loading ||
    !questions.length ||
    currentQuestion >= questions.length ||
    !questions[currentQuestion]
  ) {
    return (
      <div className="max-w-xl mx-auto mt-20 p-6 text-center text-xl">
        Loading questions...
      </div>
    );
  }

  // Quiz UI
  return (
    <div className="max-w-xl mx-auto mt-20 p-6 bg-white rounded-lg shadow-md font-sans">
      {showScore ? (
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600 mb-6">
            You scored {score} out of {questions.length}
          </div>
          <button
            onClick={restartQuiz}
            className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
          >
            Restart Quiz
          </button>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <div className="text-lg font-medium text-gray-600">
              Question {currentQuestion + 1}/{questions.length}
            </div>
            <div
              className={`text-lg font-bold ${
                timer <= 3 ? "text-red-500" : "text-blue-500"
              }`}
            >
              ⏱ {timer}s
            </div>
          </div>

          <div className="text-xl font-bold text-gray-900 mb-6">
            {questions[currentQuestion].questionText}
          </div>

          <div className="space-y-4">
            {questions[currentQuestion].answerOptions.map(
              (answerOption, index) => {
                let baseClasses =
                  "w-full px-4 py-3 text-left rounded-md transition";

                if (answerClicked) {
                  if (index === selectedAnswerIndex) {
                    baseClasses += answerOption.isCorrect
                      ? " bg-green-500 text-white"
                      : " bg-red-500 text-white";
                  } else if (answerOption.isCorrect) {
                    baseClasses += " bg-green-500 text-white";
                  } else {
                    baseClasses += " bg-gray-200 text-gray-600";
                  }
                } else {
                  baseClasses +=
                    " bg-blue-500 text-white hover:bg-blue-600 cursor-pointer";
                }

                return (
                  <button
                    key={index}
                    onClick={() =>
                      handleNext(answerOption.isCorrect, index, false)
                    }
                    disabled={answerClicked}
                    className={baseClasses}
                  >
                    {answerOption.answerText}
                  </button>
                );
              }
            )}
          </div>
        </>
      )}
    </div>
  );
}
