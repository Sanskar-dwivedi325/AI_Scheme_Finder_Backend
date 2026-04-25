package com.example.SchemePortal.model;


public class UserQuery {
    private String state;     // required
    private int age;          // required
    private String city;      // optional
    private String caste;     // optional
    private String income;    // optional
    private Boolean student;  // optional
    private String gender;    // optional
    private String occupation;// optional
    private String category;  // optional
    private String disability;// optional

    // Getters and setters
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getCaste() { return caste; }
    public void setCaste(String caste) { this.caste = caste; }

    public String getIncome() { return income; }
    public void setIncome(String income) { this.income = income; }

    public Boolean getStudent() { return student; }
    public void setStudent(Boolean student) { this.student = student; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getOccupation() { return occupation; }
    public void setOccupation(String occupation) { this.occupation = occupation; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDisability() { return disability; }
    public void setDisability(String disability) { this.disability = disability; }
}
