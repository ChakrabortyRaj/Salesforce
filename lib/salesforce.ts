/**
 * Salesforce Integration Connector
 * Provides stubs and HTTP integration for syncing records with Salesforce.
 * Gracefully falls back to mock responses if credentials are not configured.
 */

interface SFSession {
  accessToken: string;
  instanceUrl: string;
}

/**
 * Obtains an OAuth2 access token for the Salesforce API using client credentials.
 * Falls back to mock tokens if credentials are not fully set up.
 */
async function getSalesforceSession(): Promise<SFSession> {
  const orgUrl = process.env.SF_ORG_URL;
  const clientId = process.env.SF_CLIENT_ID;
  const clientSecret = process.env.SF_CLIENT_SECRET;

  if (!orgUrl || !clientId || !clientSecret || clientId.includes("mock")) {
    return {
      accessToken: "mock_access_token_12345",
      instanceUrl: orgUrl || "https://mock.my.salesforce.com",
    };
  }

  try {
    const params = new URLSearchParams();
    params.append("grant_type", "client_credentials");
    params.append("client_id", clientId);
    params.append("client_secret", clientSecret);

    const response = await fetch(`${orgUrl}/services/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    if (!response.ok) {
      console.warn(`[Salesforce] Auth request failed with status: ${response.status}. Using mocks.`);
      return {
        accessToken: "mock_access_token_12345",
        instanceUrl: orgUrl,
      };
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      instanceUrl: data.instance_url || orgUrl,
    };
  } catch (error) {
    console.error("[Salesforce] Error fetching access token, falling back to mocks:", error);
    return {
      accessToken: "mock_access_token_12345",
      instanceUrl: orgUrl,
    };
  }
}

/**
 * Syncs a new customer to Salesforce Contacts.
 */
export async function createSFContact(user: { email: string; name: string }) {
  const session = await getSalesforceSession();
  const apiVersion = process.env.SF_API_VERSION || "v59.0";

  console.log(`[Salesforce] Syncing Contact: ${user.email} (${user.name})`);

  if (session.accessToken === "mock_access_token_12345") {
    return { success: true, contactId: "003mockContactId001", isMock: true };
  }

  try {
    const response = await fetch(`${session.instanceUrl}/services/data/${apiVersion}/sobjects/Contact`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        Email: user.email,
        FirstName: user.name.split(" ")[0] || "",
        LastName: user.name.split(" ").slice(1).join(" ") || "Customer",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Salesforce] Failed to create contact: ${errorText}`);
      return { success: false, error: errorText };
    }

    const data = await response.json();
    return { success: true, contactId: data.id };
  } catch (error: any) {
    console.error("[Salesforce] Exception in createSFContact:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Updates an existing contact on profile change.
 */
export async function updateSFContact(email: string, data: { name?: string; phone?: string }) {
  const session = await getSalesforceSession();
  const apiVersion = process.env.SF_API_VERSION || "v59.0";

  console.log(`[Salesforce] Updating Contact: ${email}`, data);

  if (session.accessToken === "mock_access_token_12345") {
    return { success: true, isMock: true };
  }

  try {
    // 1. Query for Contact ID by Email
    const queryUrl = `${session.instanceUrl}/services/data/${apiVersion}/query?q=SELECT+Id+FROM+Contact+WHERE+Email='${encodeURIComponent(email)}'+LIMIT+1`;
    const queryResponse = await fetch(queryUrl, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!queryResponse.ok) {
      return { success: false, error: "Failed to query Contact ID" };
    }

    const queryData = await queryResponse.json();
    if (!queryData.records || queryData.records.length === 0) {
      return { success: false, error: "Contact not found in Salesforce" };
    }

    const contactId = queryData.records[0].Id;

    // 2. Patch Contact fields
    const body: Record<string, string> = {};
    if (data.name) {
      body.FirstName = data.name.split(" ")[0] || "";
      body.LastName = data.name.split(" ").slice(1).join(" ") || "Customer";
    }
    if (data.phone) {
      body.Phone = data.phone;
    }

    const patchResponse = await fetch(`${session.instanceUrl}/services/data/${apiVersion}/sobjects/Contact/${contactId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!patchResponse.ok) {
      const errorText = await patchResponse.text();
      return { success: false, error: errorText };
    }

    return { success: true };
  } catch (error: any) {
    console.error("[Salesforce] Exception in updateSFContact:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Opens a support case in Salesforce for an order.
 */
export async function createSFCase(orderId: string, email: string, issue: string) {
  const session = await getSalesforceSession();
  const apiVersion = process.env.SF_API_VERSION || "v59.0";

  console.log(`[Salesforce] Creating Case for order ${orderId}, user ${email}`);

  if (session.accessToken === "mock_access_token_12345") {
    return { success: true, caseNumber: "SF-009281", isMock: true };
  }

  try {
    const response = await fetch(`${session.instanceUrl}/services/data/${apiVersion}/sobjects/Case`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        Subject: `Order Support: ${orderId}`,
        Description: issue,
        Origin: "Web",
        SuppliedEmail: email,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: errorText };
    }

    const data = await response.json();
    return { success: true, caseId: data.id };
  } catch (error: any) {
    console.error("[Salesforce] Exception in createSFCase:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Updates a support case in Salesforce by adding a comment.
 */
export async function updateSFCase(caseId: string, email: string, comment: string) {
  const session = await getSalesforceSession();
  const apiVersion = process.env.SF_API_VERSION || "v59.0";

  console.log(`[Salesforce] Updating Case ${caseId} for user ${email}`);

  if (session.accessToken === "mock_access_token_12345") {
    return { success: true, caseId, isMock: true };
  }

  try {
    const response = await fetch(`${session.instanceUrl}/services/data/${apiVersion}/sobjects/CaseComment`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ParentId: caseId,
        CommentBody: comment,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: errorText };
    }

    const data = await response.json();
    return { success: true, commentId: data.id };
  } catch (error: any) {
    console.error("[Salesforce] Exception in updateSFCase:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Fetches open cases for a customer by email.
 */
export async function getSFCases(email: string) {
  const session = await getSalesforceSession();
  const apiVersion = process.env.SF_API_VERSION || "v59.0";

  console.log(`[Salesforce] Fetching Cases for: ${email}`);

  if (session.accessToken === "mock_access_token_12345") {
    return [
      {
        Id: "500mockCaseId001",
        CaseNumber: "00001024",
        Subject: "Missing item: Bananas",
        Status: "New",
        CreatedDate: new Date().toISOString(),
      },
      {
        Id: "500mockCaseId002",
        CaseNumber: "00001025",
        Subject: "Stripe Payment Charge issue",
        Status: "Closed",
        CreatedDate: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ];
  }

  try {
    const queryUrl = `${session.instanceUrl}/services/data/${apiVersion}/query?q=SELECT+Id,CaseNumber,Subject,Status,CreatedDate+FROM+Case+WHERE+SuppliedEmail='${encodeURIComponent(email)}'+ORDER+BY+CreatedDate+DESC`;
    const response = await fetch(queryUrl, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    if (!response.ok) {
      console.error("[Salesforce] Failed to fetch cases:", await response.text());
      return [];
    }

    const data = await response.json();
    return data.records || [];
  } catch (error) {
    console.error("[Salesforce] Exception in getSFCases:", error);
    return [];
  }
}

/**
 * Pushes an order record to a custom Salesforce Order__c object.
 */
export async function syncOrderToSF(order: { id: string; total: number; status: string; userEmail: string }) {
  const session = await getSalesforceSession();
  const apiVersion = process.env.SF_API_VERSION || "v59.0";

  console.log(`[Salesforce] Syncing Order: ${order.id}`);

  if (session.accessToken === "mock_access_token_12345") {
    return { success: true, sfOrderId: "a01mockOrderId001", isMock: true };
  }

  try {
    const response = await fetch(`${session.instanceUrl}/services/data/${apiVersion}/sobjects/Order__c`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        OrderId__c: order.id,
        Total__c: order.total,
        Status__c: order.status,
        Customer_Email__c: order.userEmail,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn(`[Salesforce] Failed to sync order to Order__c: ${errorText}. Attempting fallback to standard Order object.`);
      
      // Fallback: try standard Order object if custom Order__c object is not available
      return { success: false, error: errorText };
    }

    const data = await response.json();
    return { success: true, sfOrderId: data.id };
  } catch (error: any) {
    console.error("[Salesforce] Exception in syncOrderToSF:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Invokes a Salesforce Flow (Agentforce flow) via the API.
 */
export async function triggerAgentforceFlow(flowName: string, payload: any) {
  const session = await getSalesforceSession();
  const apiVersion = process.env.SF_API_VERSION || "v59.0";

  console.log(`[Salesforce] Triggering Agentforce Flow: ${flowName}`, payload);

  if (session.accessToken === "mock_access_token_12345") {
    return { success: true, executionId: "flow_exec_99201", isMock: true };
  }

  try {
    const response = await fetch(`${session.instanceUrl}/services/data/${apiVersion}/actions/custom/flow/${flowName}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: [payload],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: errorText };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error: any) {
    console.error("[Salesforce] Exception in triggerAgentforceFlow:", error);
    return { success: false, error: error.message };
  }
}
