/**
 * Safe SQL Query Builder for PostgreSQL.
 * 
 * Dynamically constructs WHERE clauses while maintaining strict parameterization.
 * Prevents SQL injection by ensuring values are always passed via $1, $2, etc.,
 * rather than string concatenation.
 */
export class QueryBuilder {
  private baseQuery: string;
  private conditions: string[] = [];
  private params: any[] = [];
  private orderByClause: string = '';
  private limitClause: string = '';

  constructor(baseQuery: string) {
    this.baseQuery = baseQuery;
  }

  /**
   * Adds a condition to the WHERE clause.
   * @param condition - The SQL condition string containing a placeholder (e.g., 'price >= #')
   * @param value - The value to bind to the placeholder
   */
  where(condition: string, value: any): this {
    if (value === undefined || value === null || value === '') {
      return this; // Skip empty filters
    }
    
    this.params.push(value);
    // Replace the generic '#' with the actual pg placeholder (e.g., $1)
    const pgCondition = condition.replace('#', `$${this.params.length}`);
    this.conditions.push(pgCondition);
    
    return this;
  }

  /**
   * Adds a raw condition without parameters (e.g., 'status = ''active''')
   */
  whereRaw(condition: string): this {
    this.conditions.push(condition);
    return this;
  }

  orderBy(clause: string): this {
    this.orderByClause = `ORDER BY ${clause}`;
    return this;
  }

  limit(limit: number): this {
    this.params.push(limit);
    this.limitClause = `LIMIT $${this.params.length}`;
    return this;
  }

  build(): { text: string; params: any[] } {
    let text = this.baseQuery;

    if (this.conditions.length > 0) {
      text += ` WHERE ${this.conditions.join(' AND ')}`;
    }

    if (this.orderByClause) {
      text += ` ${this.orderByClause}`;
    }

    if (this.limitClause) {
      text += ` ${this.limitClause}`;
    }

    return { text, params: this.params };
  }
}
