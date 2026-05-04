
```javascript
import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

// Simple in-memory voting storage
const votes = {
  option1: 0,
  option2: 0,
  option3: 0,
  option4: 0,
};

const conversationHistory = [];

// Initialize readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function getUserInput(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim());
    });
  });
}

function displayVotingMenu() {
  console.log("\n========== VOTING SYSTEM ==========");
  console.log("Options:");
  console.log("1. Vote for Option 1");
  console.log("2. Vote for Option 2");
  console.log("3. Vote for Option 3");
  console.log("4. Vote for Option 4");
  console.log("5. View Results");
  console.log("6. Ask Claude about voting");
  console.log("7. Exit");
  console.log("===================================\n");
}

function recordVote(option) {
  if (option in votes) {
    votes[option]++;
    return true;
  }
  return false;
}

function getResults() {
  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);
  let results = `\n========== VOTING RESULTS ==========\n`;
  results += `Total votes cast: ${totalVotes}\n`;
  results += `Option 1: ${votes.option1} votes`;
  if (totalVotes > 0)
    results += ` (${((votes.option1 / totalVotes) * 100).toFixed(1)}%)`;
  results += `\n`;
  results += `Option 2: ${votes.option2} votes`;
  if (totalVotes > 0)
    results += ` (${((votes.option2 / totalVotes) * 100).toFixed(1)}%)`;
  results += `\n`;
  results += `Option 3: ${votes.option3} votes`;
  if (totalVotes > 0)
    results += ` (${((votes.option3 / totalVotes) * 100).toFixed(1)}%)`;
  results += `\n`;
  results += `Option 4: ${votes.option4} votes`;
  if (totalVotes > 0)
    results += ` (${((votes.option4 / totalVotes) * 100).toFixed(1)}%)`;
  results += `\n`;
  results += `====================================\n`;
  return results;
}

async function askClaudeAboutVoting(userMessage) {
  const votingContext = `Current voting results:
- Option 1: ${votes.option1} votes
- Option 2: ${votes.option2} votes
- Option 3: ${votes.option3} votes
- Option 4: ${votes.option4} votes
Total votes: ${Object.values(votes).reduce((a, b) => a + b, 0)}`;

  // Add user message to conversation history
  conversationHistory.push({
    role: "user",
    content: `${userMessage}\n\n${votingContext}`,
  });

  // Create messages array with conversation history
  const messages = conversationHistory.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    system:
      "You are a helpful voting system assistant. Provide insightful analysis of voting patterns and answer questions about the voting process. Be concise and friendly.",
    messages: messages,
  });

  const assistantMessage =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Add assistant response to conversation history
  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

async function main() {
  console.log("Welcome to the Simple Voting System!");
  console.log("This system demonstrates voting with Claude AI analysis.\n");

  // Demo: Simulate some votes to show the system working
  console.log("System: Simulating initial votes for demonstration...");
  recordVote("option1");
  recordVote("option1");
  recordVote("option2");
  recordVote("option3");
  recordVote("option3");
  recordVote("option3");
  console.log("Initial votes recorded.\n");

  let running = true;

  while (running) {
    displayVotingMenu();
    const choice = await getUserInput(
      "Enter your choice (1-7): "
    );

    switch (choice) {
      case "1":
        recordVote("option1");
        console.log("Vote recorded for Option 1!");
        break;
      case "2":
        recordVote("option2");
        console.log("Vote recorded for Option 2!");
        break;
      case "3":
        recordVote("option3");
        console.log("Vote recorded for Option 3!");
        break;
      case "4":
        recordVote("option4");
        console.log("Vote recorded for Option 4!");
        break;
      case "5":
        console.log(getResults());
        break;
      case "6":
        const userQuestion = await getUserInput(
          "Ask Claude about the voting: "
        );
        console.log("\nClaude is thinking...");
        try {
          const response = await askClaudeAboutVoting(userQuestion);
          console.log("\nClaude's Response:");
          console.log(response);
        } catch (error) {
          console.error("Error getting response from Claude:", error);
        }