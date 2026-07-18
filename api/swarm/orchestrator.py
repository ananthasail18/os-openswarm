from .agents import run_evaluator_agent, run_builder_agent, run_synthesis_agent, run_rag_agent

def run_adaptive_session(telemetry_data: dict, target_topic: str, pdf_text: str = None) -> dict:
    """
    Orchestrates the multi-agent swarm flow.
    """
    
    rag_outline = None
    if pdf_text:
        rag_outline = run_rag_agent(pdf_text)
    
    insights = run_evaluator_agent(telemetry_data)
    
    builder_instructions = run_builder_agent(insights, target_topic, rag_outline)
    
    synthesized_content = run_synthesis_agent(builder_instructions, target_topic)
    
    return {
        "status": "success",
        "agent_traces": {
            "rag_outline": rag_outline,
            "evaluator_insights": insights,
            "builder_instructions": builder_instructions
        },
        "personalized_content": synthesized_content
    }
