import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vvbpjrrqfzcsnbqpgxsu.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2YnBqcnJxZnpjc25icXBneHN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5NzE1OTcsImV4cCI6MjA3NDU0NzU5N30.NENo7-M8KFLjNIQ6qoj4m7_BQPaIFc1_QkD4j-fDMc8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
