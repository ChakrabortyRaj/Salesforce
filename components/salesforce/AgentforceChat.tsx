"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";

interface Message {
  id: string;
  sender: "agent" | "user" | "system";
  text: string;
  timestamp: Date;
}

export default function AgentforceChat() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isSalesforceLoaded, setIsSalesforceLoaded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Flow control states for the interactive simulator
  const [flowState, setFlowState] = useState<"idle" | "collecting_email" | "collecting_issue" | "collecting_update" | "confirming_new_case_flow">("idle");
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [selectedCase, setSelectedCase] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const welcomedRef = useRef(false);

  // Salesforce config from public environment variables with fallbacks
  const orgId = process.env.NEXT_PUBLIC_SF_ORG_ID || '00Dfj00000QwO80';
  const deploymentName = process.env.NEXT_PUBLIC_SF_DEPLOYMENT_NAME || 'Messagin';
  const instanceUrl = process.env.NEXT_PUBLIC_SF_INSTANCE_URL || 'https://orgfarm-18997ef5dd-dev-ed.develop.my.site.com/ESWMessagin1782331428796';
  const scrt2Url = process.env.NEXT_PUBLIC_SF_SCRT2_URL || 'https://orgfarm-18997ef5dd-dev-ed.develop.my.salesforce-scrt.com';

  const isSalesforceConfigured = !!(orgId && deploymentName && instanceUrl);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Load Salesforce Embedded Service scripts if configured
  useEffect(() => {
    if (!isSalesforceConfigured) {
      console.log("[Agentforce Chat] Salesforce configurations missing. Loading simulation mode.");
      return;
    }

    console.log("[Agentforce Chat] Salesforce configurations found. Injecting bootstrap script.");
    
    // Inject Salesforce CSS or libraries
    const scriptId = "salesforce-embedded-messaging-script";
    if (document.getElementById(scriptId)) {
      setIsSalesforceLoaded(true);
      return;
    }

    // Set up settings
    (window as any).initEmbeddedMessaging = function () {
      try {
        const bootstrap = (window as any).embeddedservice_bootstrap;
        bootstrap.settings.language = "en_US";
        
        // Pass prepopulated fields if user is logged in
        if (session?.user) {
          const nameParts = (session.user.name || "").split(" ");
          const firstName = nameParts[0] || "";
          const lastName = nameParts.slice(1).join(" ") || "Customer";
          
          bootstrap.prechatAPI.setPrechatValues({
            "FirstName": firstName,
            "LastName": lastName,
            "Email": session.user.email
          });
        }

        bootstrap.init(
          orgId,
          deploymentName,
          instanceUrl,
          {
            scrt2URL: scrt2Url || `${instanceUrl}/services/data/v59.0`
          }
        );
        setIsSalesforceLoaded(true);
      } catch (err) {
        console.error("[Agentforce Chat] Error loading Embedded Messaging: ", err);
      }
    };

    // Prepopulate user context changes
    window.addEventListener("onEmbeddedMessagingReady", () => {
      if (session?.user) {
        try {
          const bootstrap = (window as any).embeddedservice_bootstrap;
          const nameParts = (session.user.name || "").split(" ");
          const firstName = nameParts[0] || "";
          const lastName = nameParts.slice(1).join(" ") || "Customer";
          
          bootstrap.prechatAPI.setPrechatValues({
            "FirstName": firstName,
            "LastName": lastName,
            "Email": session.user.email
          });
        } catch (e) {
          console.error(e);
        }
      }
    });

    const script = document.createElement("script");
    script.id = scriptId;
    script.type = "text/javascript";
    script.src = `${instanceUrl}/assets/js/bootstrap.min.js`;
    script.onload = () => {
      if (typeof (window as any).initEmbeddedMessaging === "function") {
        (window as any).initEmbeddedMessaging();
      }
    };

    document.body.appendChild(script);

    return () => {
      // Clean up script on unmount
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [isSalesforceConfigured, orgId, deploymentName, instanceUrl, scrt2Url, session]);

  // Initial welcome message for the simulator
  useEffect(() => {
    if (isOpen && !welcomedRef.current) {
      welcomedRef.current = true;
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        
        let initialMsg = "";
        let senderEmail = "";
        let senderName = "";

        if (session?.user) {
          senderEmail = session.user.email || "";
          senderName = session.user.name || "";
          setUserEmail(senderEmail);
          setUserName(senderName);
          initialMsg = `Hi ${senderName}! I'm the ASDA Support Agent, powered by Agentforce. I have loaded your customer context: **${senderEmail}**.\n\nHow can I help you today? You can choose to create a support case or check your latest case.`;
          setFlowState("idle");
        } else {
          initialMsg = "Hello! I am the ASDA Support Agent, powered by Agentforce.\n\nI see you are not logged in. Could you please provide your **Email Address** so I can assist you with your cases?";
          setFlowState("collecting_email");
        }

        setMessages([
          {
            id: "1",
            sender: "agent",
            text: initialMsg,
            timestamp: new Date(),
          },
        ]);
      }, 800);
    }
  }, [isOpen, session]);

  // Add system notifications on auth state changes
  useEffect(() => {
    if (isOpen && session?.user && userEmail !== session.user.email) {
      const email = session.user.email || "";
      const name = session.user.name || "";
      setUserEmail(email);
      setUserName(name);
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          sender: "system",
          text: `User logged in as ${name}. Email context updated to ${email}.`,
          timestamp: new Date(),
        },
      ]);
      setFlowState("idle");
    }
  }, [session, isOpen, userEmail]);

  // Send message handler in simulation mode
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputValue.trim();
    if (!text) return;

    if (!textToSend) {
      setInputValue("");
    }

    // Add user message
    const userMsgId = `user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: "user",
        text,
        timestamp: new Date(),
      },
    ]);

    setIsTyping(true);

    // Wait a brief simulated latency
    setTimeout(async () => {
      try {
        let reply = "";
        let newState = flowState;

        if (flowState === "collecting_email") {
          // Simple email validation
          if (text.includes("@") && text.includes(".")) {
            setUserEmail(text);
            setUserName(text.split("@")[0]);
            reply = `Thank you! I have set your support email to **${text}**.\n\nHow can I help you today? You can choose to **create a new case** or **update your latest case**.`;
            newState = "idle";
          } else {
            reply = "That doesn't look like a valid email address. Please enter a valid email address so I can access your cases.";
            newState = "collecting_email";
          }
        } else if (flowState === "collecting_issue") {
          // Send request to API to create case
          reply = await simulateCreateCase(text);
          newState = "idle";
        } else if (flowState === "collecting_update") {
          // Send request to API to update case
          reply = await simulateUpdateCase(text);
          newState = "idle";
        } else {
          // Process standard text keywords
          const lowerText = text.toLowerCase();
          
          if (lowerText.includes("create") || lowerText.includes("new case") || lowerText.includes("open case") || lowerText.includes("support request")) {
            reply = "I will help you create a new support case. Please enter the details of the issue you are experiencing (e.g. damaged item, late delivery, general query).";
            newState = "collecting_issue";
          } else if (lowerText.includes("update") || lowerText.includes("latest case") || lowerText.includes("edit case") || lowerText.includes("comment")) {
            reply = await simulateFetchLatestCase();
            if (reply.includes("What details")) {
              newState = "collecting_update";
            } else {
              newState = "idle";
            }
          } else if (lowerText.includes("hello") || lowerText.includes("hi") || lowerText.includes("hey")) {
            reply = `Hello! How can I assist you today? You can ask me to "create a support case" or "update my latest case".`;
            newState = "idle";
          } else {
            reply = `I understand you said: "${text}". I am optimized to manage support cases.\n\nWould you like to:\n1. **Create a support case**\n2. **Update your latest case**`;
            newState = "idle";
          }
        }

        setIsTyping(false);
        setFlowState(newState);
        setMessages((prev) => [
          ...prev,
          {
            id: `agent-${Date.now()}`,
            sender: "agent",
            text: reply,
            timestamp: new Date(),
          },
        ]);
      } catch (err: any) {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `agent-error-${Date.now()}`,
            sender: "agent",
            text: `Sorry, I encountered an error while processing your request: ${err.message}`,
            timestamp: new Date(),
          },
        ]);
      }
    }, 1000);
  };

  // POST /api/v1/salesforce/case
  const simulateCreateCase = async (issue: string): Promise<string> => {
    try {
      const response = await fetch("/api/v1/salesforce/case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          issue,
          orderId: "Web Inquiry"
        })
      });
      const data = await response.json();
      if (data.success) {
        return `✅ **Success!** Case created successfully in Salesforce.\n\n- **Case ID:** ${data.data.caseId || "500X000000abcde"}\n- **Case Number:** ${data.data.caseNumber || "SF-009281"}\n- **Subject:** General Inquiry\n- **Details:** ${issue}\n\nOur support team has been notified.`;
      } else {
        return `❌ Failed to create case: ${data.error || "Unknown error"}`;
      }
    } catch (e: any) {
      return `❌ API connection failed: ${e.message}`;
    }
  };

  // GET /api/v1/salesforce/case?email=...
  const simulateFetchLatestCase = async (): Promise<string> => {
    try {
      const response = await fetch(`/api/v1/salesforce/case?email=${encodeURIComponent(userEmail)}`);
      const data = await response.json();
      
      if (data.success && data.data && data.data.length > 0) {
        // Find latest case by CreatedDate
        const sorted = [...data.data].sort((a: any, b: any) => 
          new Date(b.CreatedDate).getTime() - new Date(a.CreatedDate).getTime()
        );
        const latest = sorted[0];
        setSelectedCase(latest);
        
        return `📂 **Found Latest Case:**\n- **Case Number:** ${latest.CaseNumber}\n- **Subject:** ${latest.Subject}\n- **Status:** ${latest.Status}\n- **Created:** ${new Date(latest.CreatedDate).toLocaleDateString()}\n\nWhat details or comments would you like to add to this case?`;
      } else {
        return `🔍 No support cases found under the email **${userEmail}**.\n\nWould you like to **create a new case** instead?`;
      }
    } catch (e: any) {
      return `❌ API lookup failed: ${e.message}`;
    }
  };

  // PATCH /api/v1/salesforce/case
  const simulateUpdateCase = async (comment: string): Promise<string> => {
    if (!selectedCase) {
      return "No case was selected for updates. Please try again.";
    }
    try {
      const response = await fetch("/api/v1/salesforce/case", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: selectedCase.Id,
          email: userEmail,
          comment
        })
      });
      const data = await response.json();
      if (data.success) {
        const num = selectedCase.CaseNumber;
        setSelectedCase(null);
        return `✅ **Case Updated!** Comment added to Case **#${num}** in Salesforce.\n\n- **Comment:** "${comment}"`;
      } else {
        return `❌ Failed to update case: ${data.error || "Unknown error"}`;
      }
    } catch (e: any) {
      return `❌ API connection failed: ${e.message}`;
    }
  };

  // Quick Action triggers
  const handleQuickAction = (action: string) => {
    if (action === "create") {
      handleSendMessage("Create a new support case");
    } else if (action === "update") {
      handleSendMessage("Update my latest case");
    }
  };

  // If Salesforce is loaded, we do not render our custom overlay because Salesforce loads its own floating launcher.
  if (isSalesforceLoaded && isSalesforceConfigured) {
    return null; // Let the Salesforce SDK render the chat floating button
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-[#007A33] hover:bg-[#005c26] text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 flex items-center justify-center relative group"
          aria-label="Open support chat"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-6 h-6 animate-pulse"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.25 8.511c.084.29.128.597.128.916 0 2.21-1.79 4.017-4.004 4.017a3.71 3.71 0 0 1-.397-.021c-.097.604-.424 1.132-.916 1.488A4.47 4.47 0 0 1 12 15.33c-.702 0-1.365-.16-1.957-.447a3.562 3.562 0 0 1-1.124-.87c-.495-.536-.78-1.25-.78-2.029 0-.46.105-.892.291-1.277a4.437 4.437 0 0 1-1.966-3.708c0-2.21 1.79-4.017 4.004-4.017a3.71 3.71 0 0 1 .397.021C10.961 2.41 11.288 1.882 11.78 1.526A4.47 4.47 0 0 1 14.53 1c.702 0 1.366.16 1.957.447a3.562 3.562 0 0 1 1.124.87c.495.536.78 1.25.78 2.029 0 .46-.105.892-.291 1.277a4.437 4.437 0 0 1 1.966 3.708Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a.75.75 0 0 1-1.074-.765 7.99 7.99 0 0 0 1.257-3.241C4.347 15.682 3 13.978 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
            />
          </svg>
          <span className="absolute right-12 bg-[#FFD900] text-black font-bold text-[10px] px-2 py-0.5 rounded shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Agentforce Support
          </span>
        </button>
      )}

      {/* Chat Window Box */}
      {isOpen && (
        <div className="bg-white w-[360px] h-[500px] rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
          {/* Header */}
          <div className="bg-[#007A33] text-white p-4 flex items-center justify-between shadow-md">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-[#FFD900] flex items-center justify-center text-black font-bold text-sm">
                AF
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">ASDA Support Agent</h3>
                <span className="text-[10px] text-green-100 flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1 animate-ping inline-block"></span>
                  Agentforce Active (Simulation)
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 transition-colors p-1"
              aria-label="Close chat"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* User Context Banner */}
          <div className="bg-gray-50 border-b border-gray-100 px-4 py-2 text-xs flex justify-between items-center text-gray-500">
            <span>
              {userEmail ? (
                <>
                  Context: <strong className="text-gray-700">{userName || userEmail} ({userEmail})</strong>
                </>
              ) : (
                <span className="text-amber-600 font-medium">⚠️ No user context set</span>
              )}
            </span>
            {session?.user && (
              <span className="bg-green-100 text-green-800 text-[9px] font-bold px-1.5 py-0.5 rounded">
                Logged In
              </span>
            )}
          </div>

          {/* Messages Log */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50/50">
            {messages.map((msg) => {
              if (msg.sender === "system") {
                return (
                  <div key={msg.id} className="text-center">
                    <span className="inline-block bg-gray-200 text-gray-600 text-[10px] px-2 py-0.5 rounded-full font-medium">
                      {msg.text}
                    </span>
                  </div>
                );
              }
              const isAgent = msg.sender === "agent";
              return (
                <div key={msg.id} className={`flex ${isAgent ? "justify-start" : "justify-end"}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed shadow-sm ${
                      isAgent
                        ? "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                        : "bg-[#007A33] text-white rounded-tr-none"
                    }`}
                    style={{ whiteSpace: "pre-line" }}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none p-3 text-xs shadow-sm flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action Buttons */}
          {flowState === "idle" && userEmail && (
            <div className="px-4 py-2 bg-white border-t border-gray-100 flex gap-2 overflow-x-auto scrollbar-none">
              <button
                onClick={() => handleQuickAction("create")}
                className="bg-green-50 hover:bg-green-100 text-[#007A33] border border-green-200 rounded-full px-3 py-1.5 text-[10px] font-bold transition-all shrink-0 shadow-sm"
              >
                ➕ Create Support Case
              </button>
              <button
                onClick={() => handleQuickAction("update")}
                className="bg-yellow-50 hover:bg-yellow-100 text-yellow-800 border border-yellow-200 rounded-full px-3 py-1.5 text-[10px] font-bold transition-all shrink-0 shadow-sm"
              >
                🔄 Update Latest Case
              </button>
            </div>
          )}

          {/* Form Input */}
          <div className="p-3 bg-white border-t border-gray-100 flex items-center space-x-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendMessage();
              }}
              placeholder={
                flowState === "collecting_email"
                  ? "Enter your email address..."
                  : flowState === "collecting_issue"
                  ? "Describe your support issue..."
                  : flowState === "collecting_update"
                  ? "Enter case comments/update..."
                  : "Type a message..."
              }
              className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#007A33] focus:border-[#007A33]"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim()}
              className="bg-[#007A33] text-white p-2 rounded-full hover:bg-[#005c26] disabled:bg-gray-200 disabled:text-gray-400 transition-colors shadow-md"
              aria-label="Send message"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
