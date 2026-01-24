# Regulatory System - Web Portal User Guide

This document provides a comprehensive guide to the features available on the Regulatory System Web Portal. The portal serves three distinct user roles: **Administrators**, **Regulatory Authorities**, and **Institutions**.

## 🚀 Getting Started

### Accessing the Portal
1.  Open your web browser (Chrome, Edge, Firefox).
2.  Navigate to the deployed URL (e.g., `http://localhost:5173` for testing).

### authentication
*   **Login**: All users access the same login page at `/login`.
    *   Enter your **Email** and **Password**.
    *   The system automatically directs you to the correct dashboard based on your role.
*   **Registration**: New Institutions must register via the "Sign Up" link on the login page.

---

## 🛡️ Administrator Features

The Administrator role has full oversight of the system, managing users and auditing actions.

### 1. Admin Dashboard (`/admin`)
*   **User Management Table**:
    *   **List Users**: View all registered users (Authorities, Institutions) in a paginated table.
    *   **Status Indicators**: See at a glance if a user is Active (Green) or Inactive (Red).
*   **User Actions**:
    *   **Activate/Deactivate**: Toggle the status switch to enable or disable a user's access instantly.
    *   **Delete User**: Use the delete (trash can) icon to soft-delete a user from the system.

### 2. System Monitoring
*   **Audit Logs**: View a chronological history of all critical actions taken within the system (e.g., approvals, overrides).
*   **Chat History**: Monitor interactions between Institutions and the AI Chatbot to ensure quality and compliance.

---

## 🏛️ Regulatory Authority Features

Regulatory Authorities (e.g., AICTE officers) use the portal to inspect and approve institutions.

### 1. Authority Dashboard (`/authority`)
*   **Institution Overview**: View a list of assigned institutions with their current compliance status.
*   **Status Filtering**: Filter the list by 'Pending', 'Approved', or 'Rejected'.

### 2. Inspection & Verification
*   **Compliance Graph**: Click on any institution to open their **Decision Logic Graph**.
    *   **Visual Inspection**: See the exact path the institution took through the regulatory decision tree.
    *   **Green Nodes**: Criteria the institution passed.
    *   **Red Nodes**: Criteria where the institution failed.
*   **Approval Actions**: (If enabled) Approve or Reject specific registration requests based on the graph data.

---

## 🏫 Institution Features

Institutions use the portal to view their standing and understand compliance gaps.

### 1. Registration (`/register`)
*   **Sign Up**: Create a new account by providing:
    *   Institution Name
    *   Location/Address
    *   Institution Type (Technical, Management, etc.)
    *   Email & Password
*   **Approval Wait**: After registration, access may be pending until approved by an Authority/Admin.

### 2. Institution Dashboard (`/dashboard`)
*   **Status Card**: Large visual indicator of your current status (APPROVED, REJECTED, PENDING).
*   **Compliance Report**:
    *   **Weaknesses**: Detailed list of failed criteria.
    *   **Required Actions**: Specific steps required to fix the issues.

### 3. Graph View (`/graph-view`)
*   **Interactive Tree**: Explore your specific compliance path.
*   **Zoom & Pan**: Use mouse controls to navigate large decision trees.
*   **Understanding Failures**: Trace the path backwards from a "Red" node to see which input caused the failure.

---

## 🤖 AI Features (All Roles)

### 1. Regulatory Chatbot
*   **Ask Questions**: Use the chat interface to ask natural language questions about regulations (e.g., "What is the faculty ratio for engineering colleges?").
*   **Citations**: The AI provides answers based strictly on the regulatory rulebook.
