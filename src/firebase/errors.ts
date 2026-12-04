export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  public context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    const message = `Firestore Security Rules denied '${context.operation}' at '${context.path}'`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
  }
}
