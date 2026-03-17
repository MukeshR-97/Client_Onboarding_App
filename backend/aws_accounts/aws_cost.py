import boto3

def get_monthly_cost(access_key, secret_key, region, start, end):
    """
    Fetches AWS monthly cost per service (excluding tax and credits).
    Returns dict with services and total cost (without tax).
    """
    client = boto3.client(
        "ce",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name=region
    )

    response = client.get_cost_and_usage(
        TimePeriod={"Start": start, "End": end},
        Granularity="MONTHLY",
        Metrics=["UnblendedCost"],
        GroupBy=[{"Type": "DIMENSION", "Key": "SERVICE"}],
    )

    services = []
    total_cost = 0

    for group in response["ResultsByTime"][0]["Groups"]:
        service_name = group["Keys"][0]
        cost = float(group["Metrics"]["UnblendedCost"]["Amount"])

        # Skip tax or credits
        if service_name.lower() in ["tax", "credit", "adjustment"]:
            continue

        total_cost += cost
        services.append({
            "service": service_name,
            "cost": round(cost, 2)
        })

    return {
        "services": services,
        "total_cost": round(total_cost, 2)
    }