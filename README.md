# Aura Finance

🚀 MASTER PROMPT – Premium Personal Expense Tracker (React)

Build a world-class, premium Personal Expense Tracker using React (Vite + JavaScript) that looks like a modern fintech application rather than a college project. The application should have a clean, elegant, responsive UI with smooth animations, premium micro-interactions, and excellent user experience.

The project must include all assignment requirements:

Add Income

Add Expense

Expense Categories

Total Income

Total Expense

Current Balance

Transaction History

Search Transactions

Filter by Category

Delete Transaction

Store all data in Local Storage

In addition, enhance the project with premium features, professional design, analytics, and polished animations.

🎨 UI & Design

Create a modern fintech dashboard inspired by:

CRED

Revolut

Stripe Dashboard

Linear

Apple

Notion

Design Style:

Minimalistic

Premium

Elegant

Professional

Spacious Layout

Glassmorphism

Soft Shadows

Rounded Corners (18–20px)

Smooth Gradients

Blur Effects

Modern Typography (Inter or Poppins)

Theme:

Light & Dark Mode

Beautiful Blue + Emerald color palette

High contrast with excellent readability

📱 Pages

Dashboard

Income

Expenses

Transactions

Analytics

Budget

Savings Goals

Reports

Settings

Use React Router with animated page transitions.

🏠 Dashboard

Create a beautiful dashboard with:

Summary Cards:

Total Income

Total Expense

Current Balance

Monthly Income

Monthly Expense

Remaining Budget

Include:

Recent Transactions

Spending Overview

Expense Category Distribution

Monthly Spending Trend

Budget Progress

Savings Goal Progress

Charts:

Pie Chart

Bar Chart

Line Chart

Area Chart

Animate numbers counting from 0 to their values.

💰 Income Module

Features:

Add Income

Edit Income

Delete Income

Fields:

Amount

Description

Date

Income Source

Payment Method

Automatically update dashboard totals.

💸 Expense Module

Features:

Add Expense

Edit Expense

Delete Expense

Fields:

Amount

Description

Category

Date

Payment Method

Categories:

Food

Shopping

Travel

Education

Medical

Bills

Entertainment

Rent

Electronics

Others

Each category should have its own icon and color.

📋 Transaction Management

Display a modern transaction table.

Columns:

Date

Description

Category

Type

Amount

Payment Method

Features:

View

Edit

Delete

Search

Filter

Sort

Pagination

Instant search with highlighted matching text.

🎯 Budget Management

Allow users to:

Create monthly budgets

Create category budgets

Track budget usage

Display beautiful progress bars

Show warning when budget reaches 80%

Show alert when budget is exceeded

🎯 Savings Goals

Users can:

Create savings goals

Set target amount

Track current progress

View animated circular progress indicators

Mark goals as completed

📊 Analytics

Display beautiful animated charts:

Expense by Category

Monthly Spending

Monthly Income

Income vs Expense

Balance Trend

Top Spending Categories

Use Recharts.

🔍 Search & Filters

Search by:

Description

Category

Amount

Date

Filters:

Income

Expense

Category

Payment Method

Month

Year

Sorting:

Latest

Oldest

Highest Amount

Lowest Amount

📄 Reports

Generate:

Monthly Report

Yearly Report

Category Report

Allow:

Export CSV

Export PDF

Print Report

⚙️ Settings

Include:

Light/Dark Mode

Currency Selector

Backup Data

Restore Data

Reset All Data

💾 Local Storage

Persist:

Income

Expenses

Transactions

Budgets

Goals

Settings

Automatically restore all data when the application reloads.

🎨 UI Components

Create reusable components:

Sidebar

Top Navbar

Dashboard Cards

Transaction Card

Income Card

Expense Card

Budget Card

Goal Card

Charts

Search Bar

Filters

Buttons

Forms

Tables

Modals

Toast Notifications

Loading Spinner

Skeleton Loader

Empty State Component

Confirmation Dialog

✨ Animations

Use Framer Motion throughout the application.

Include:

Animated page transitions

Sidebar slide animation

Navbar fade animation

Card hover lift effect

Button ripple & scale effect

Card fade-in on load

Smooth modal opening

Animated counters

Loading skeleton shimmer

Floating Action Button animation

Chart animation

Toast slide animation

Delete confirmation animation

Success checkmark animation

Progress bar animation

Circular goal progress animation

Smooth dropdown animations

Hover glow effects

Smooth scrolling

Elegant micro-interactions

Animations should feel smooth and premium (60 FPS) without being distracting.

📱 Responsive Design

Fully responsive for:

Desktop

Laptop

Tablet

Mobile

Sidebar should collapse into a drawer on smaller screens.

🌟 Premium Features

Global Search

Beautiful Empty States

Floating "Add Transaction" Button

Sticky Navbar

Recent Activity Timeline

Auto Save

Keyboard Friendly Forms

Undo Delete (Toast Action)

Profile Avatar

Elegant Icons (Lucide React)

Gradient Cards

Glassmorphism Panels

Soft Background Patterns

Dynamic Theme Switching

Scroll-to-Top Button

Professional Loading Experience

📁 Folder Structure

Organize the project professionally:

src/

assets/

components/

pages/

layouts/

hooks/

context/

services/

utils/

styles/

App.jsx

Keep components modular, reusable, and easy to maintain.

🛠 Tech Stack

React (Vite + JavaScript)

React Router DOM

Tailwind CSS

Framer Motion

Recharts

Lucide React

React Hot Toast

React Hook Form

Local Storage

📌 Code Quality

Functional Components only

React Hooks (useState, useEffect)

Clean Architecture

Reusable Components

Well-structured folders

Responsive Design

Input Validation

Clean and readable code

Consistent naming conventions

Proper comments where necessary

Smooth performance and optimized rendering

🎯 Final Goal

The finished application should look like a premium fintech product that could be showcased in a professional portfolio. It should have exceptional UI/UX, elegant animations, responsive layouts, reusable React components, and all the required assignment functionality while providing a polished, modern experience.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e583caa3-9b59-4bcd-9f6d-977b953a50d3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
